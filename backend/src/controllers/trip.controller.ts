import type { Request, Response } from 'express';
import { z } from 'zod';
import { insertReturningId, query, withTransaction } from '../config/db';
import { streamTripPdf } from '../services/pdf.service';
import type { SavedTripRow, TripItemRow } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

const tripSchema = z.object({
  tripName: z.string().trim().min(1).max(160),
  totalBudgetUsd: z.coerce.number().positive().max(100000),
  days: z.coerce.number().int().min(1).max(365),
  includeHotel: z.boolean().default(false),
});

const itemSchema = z.object({
  itemType: z.enum(['place', 'food']),
  itemId: z.coerce.number().int().positive(),
  dayNumber: z.coerce.number().int().min(1).max(365),
});

const itemsBodySchema = z.union([
  itemSchema,
  z.object({ items: z.array(itemSchema).min(1).max(100) }),
]);

const idSchema = z.coerce.number().int().positive();

function currentUserId(req: Request): number {
  if (!req.user) throw new HttpError(401, 'Authentication required');
  return req.user.id;
}

async function getOwnedTrip(tripId: number, userId: number): Promise<SavedTripRow> {
  const rows = await query<SavedTripRow>(
    `SELECT t.id,
            t.trip_name AS "tripName",
            t.total_budget_usd AS "totalBudgetUsd",
            t.days,
            t.include_hotel AS "includeHotel",
            TO_CHAR(t.created_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS "createdAt"
     FROM saved_trips t
     WHERE t.id = :tripId AND t.user_id = :userId`,
    { tripId, userId },
  );

  const trip = rows[0];
  if (!trip) throw new HttpError(404, 'Trip not found');
  return trip;
}

async function getTripItems(tripId: number): Promise<TripItemRow[]> {
  return query<TripItemRow>(
    `SELECT i.id,
            i.item_type AS "itemType",
            i.item_id AS "itemId",
            i.day_number AS "dayNumber",
            COALESCE(p.name, f.name) AS "itemName",
            f.khmer_name AS "khmerName",
            f.pronunciation,
            COALESCE(p.image_url, f.image_url) AS "imageUrl"
     FROM saved_trip_items i
     LEFT JOIN places p ON i.item_type = 'place' AND p.id = i.item_id
     LEFT JOIN local_foods f ON i.item_type = 'food' AND f.id = i.item_id
     WHERE i.saved_trip_id = :tripId
     ORDER BY i.day_number, i.id`,
    { tripId },
  );
}

export const createTrip = asyncHandler(async (req: Request, res: Response) => {
  const data = tripSchema.parse(req.body);

  const id = await insertReturningId(
    `INSERT INTO saved_trips (user_id, trip_name, total_budget_usd, days, include_hotel)
     VALUES (:userId, :tripName, :totalBudgetUsd, :days, :includeHotel)
     RETURNING id INTO :id`,
    {
      userId: currentUserId(req),
      tripName: data.tripName,
      totalBudgetUsd: data.totalBudgetUsd,
      days: data.days,
      includeHotel: data.includeHotel ? 1 : 0,
    },
  );

  res.status(201).json({
    id,
    tripName: data.tripName,
    totalBudgetUsd: data.totalBudgetUsd,
    days: data.days,
    includeHotel: data.includeHotel,
  });
});

export const listTrips = asyncHandler(async (req: Request, res: Response) => {
  const trips = await query<SavedTripRow>(
    `SELECT t.id,
            t.trip_name AS "tripName",
            t.total_budget_usd AS "totalBudgetUsd",
            t.days,
            t.include_hotel AS "includeHotel",
            TO_CHAR(t.created_at, 'YYYY-MM-DD"T"HH24:MI:SS') AS "createdAt",
            (SELECT COUNT(*) FROM saved_trip_items i WHERE i.saved_trip_id = t.id) AS "itemCount"
     FROM saved_trips t
     WHERE t.user_id = :userId
     ORDER BY t.created_at DESC`,
    { userId: currentUserId(req) },
  );

  res.json(trips.map((trip) => ({ ...trip, includeHotel: trip.includeHotel === 1 })));
});

export const getTrip = asyncHandler(async (req: Request, res: Response) => {
  const tripId = idSchema.parse(req.params.id);
  const trip = await getOwnedTrip(tripId, currentUserId(req));
  const items = await getTripItems(trip.id);

  res.json({ ...trip, includeHotel: trip.includeHotel === 1, items });
});

export const addTripItems = asyncHandler(async (req: Request, res: Response) => {
  const tripId = idSchema.parse(req.params.id);
  const trip = await getOwnedTrip(tripId, currentUserId(req));

  const parsed = itemsBodySchema.parse(req.body);
  const items = 'items' in parsed ? parsed.items : [parsed];

  if (items.some((item) => item.dayNumber > trip.days)) {
    throw new HttpError(400, `Day number cannot exceed the trip length of ${trip.days} days`);
  }

  for (const item of items) {
    const table = item.itemType === 'place' ? 'places' : 'local_foods';
    const found = await query<{ id: number }>(`SELECT id FROM ${table} WHERE id = :itemId`, {
      itemId: item.itemId,
    });
    if (!found[0]) {
      throw new HttpError(400, `Unknown ${item.itemType} with id ${item.itemId}`);
    }
  }

  await withTransaction(async (connection) => {
    for (const item of items) {
      await connection.execute(
        `MERGE INTO saved_trip_items target
         USING (SELECT :tripId AS saved_trip_id, :itemType AS item_type, :itemId AS item_id, :dayNumber AS day_number FROM dual) source
         ON (target.saved_trip_id = source.saved_trip_id
             AND target.item_type = source.item_type
             AND target.item_id = source.item_id
             AND target.day_number = source.day_number)
         WHEN NOT MATCHED THEN
           INSERT (saved_trip_id, item_type, item_id, day_number)
           VALUES (source.saved_trip_id, source.item_type, source.item_id, source.day_number)`,
        {
          tripId,
          itemType: item.itemType,
          itemId: item.itemId,
          dayNumber: item.dayNumber,
        },
      );
    }
  });

  res.status(201).json({ tripId, saved: items.length });
});

export const exportTripPdf = asyncHandler(async (req: Request, res: Response) => {
  const tripId = idSchema.parse(req.params.id);
  const trip = await getOwnedTrip(tripId, currentUserId(req));
  const items = await getTripItems(trip.id);

  streamTripPdf(res, trip, items);
});

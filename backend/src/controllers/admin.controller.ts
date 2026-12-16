import type { Request, Response } from 'express';
import { z } from 'zod';
import { execute, insertReturningId, query, withTransaction } from '../config/db';
import type { FoodRow, PlaceRow } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

const idSchema = z.coerce.number().int().positive();
const imageUrlSchema = z.string().trim().max(1000).optional().default('');

const provinceSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase slug like siem-reap')
    .max(140),
  region: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10),
  bestSeason: z.string().trim().min(2).max(200),
  travelTips: z.string().trim().min(5),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  imageUrl: imageUrlSchema,
});

const placeSchema = z.object({
  provinceId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2).max(160),
  category: z.enum(['visit', 'play']),
  description: z.string().trim().min(10),
  entryFeeUsd: z.coerce.number().min(0).max(100000),
  budgetTier: z.enum(['budget', 'comfort', 'premium']),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  imageUrl: imageUrlSchema,
});

const foodSchema = z.object({
  provinceId: z.coerce.number().int().positive(),
  name: z.string().trim().min(2).max(160),
  khmerName: z.string().trim().min(1).max(120),
  pronunciation: z.string().trim().min(1).max(160),
  description: z.string().trim().min(10),
  ingredients: z.string().trim().min(3).max(500),
  spiceLevel: z.enum(['mild', 'medium', 'spicy']),
  avgPriceUsd: z.coerce.number().min(0).max(100000),
  budgetTier: z.enum(['budget', 'comfort', 'premium']),
  imageUrl: imageUrlSchema,
});

export const listPlacesAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const rows = await query<PlaceRow>(
    `SELECT p.id,
            p.province_id AS "provinceId",
            pr.name AS "provinceName",
            p.name,
            p.category,
            p.description,
            p.entry_fee_usd AS "entryFeeUsd",
            p.budget_tier AS "budgetTier",
            p.latitude,
            p.longitude,
            p.image_url AS "imageUrl"
     FROM places p
     JOIN provinces pr ON pr.id = p.province_id
     ORDER BY pr.name, p.name`,
  );
  res.json(rows);
});

export const listFoodsAdmin = asyncHandler(async (_req: Request, res: Response) => {
  const rows = await query<FoodRow>(
    `SELECT f.id,
            f.province_id AS "provinceId",
            pr.name AS "provinceName",
            f.name,
            f.khmer_name AS "khmerName",
            f.pronunciation,
            f.description,
            f.ingredients,
            f.spice_level AS "spiceLevel",
            f.avg_price_usd AS "avgPriceUsd",
            f.budget_tier AS "budgetTier",
            f.image_url AS "imageUrl"
     FROM local_foods f
     JOIN provinces pr ON pr.id = f.province_id
     ORDER BY pr.name, f.name`,
  );
  res.json(rows);
});

export const createProvince = asyncHandler(async (req: Request, res: Response) => {
  const data = provinceSchema.parse(req.body);
  const id = await insertReturningId(
    `INSERT INTO provinces (name, slug, region, description, best_season, travel_tips, latitude, longitude, image_url)
     VALUES (:name, :slug, :region, :description, :bestSeason, :travelTips, :latitude, :longitude, :imageUrl)
     RETURNING id INTO :id`,
    { ...data, imageUrl: data.imageUrl || null },
  );
  res.status(201).json({ id });
});

export const updateProvince = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);
  const data = provinceSchema.parse(req.body);

  const affected = await execute(
    `UPDATE provinces
     SET name = :name,
         slug = :slug,
         region = :region,
         description = :description,
         best_season = :bestSeason,
         travel_tips = :travelTips,
         latitude = :latitude,
         longitude = :longitude,
         image_url = :imageUrl
     WHERE id = :id`,
    { ...data, imageUrl: data.imageUrl || null, id },
  );

  if (affected === 0) throw new HttpError(404, 'Province not found');
  res.json({ id });
});

export const deleteProvince = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);

  await withTransaction(async (connection) => {
    await connection.execute(
      `DELETE FROM saved_trip_items
       WHERE item_type = 'place' AND item_id IN (SELECT id FROM places WHERE province_id = :id)`,
      { id },
    );
    await connection.execute(
      `DELETE FROM saved_trip_items
       WHERE item_type = 'food' AND item_id IN (SELECT id FROM local_foods WHERE province_id = :id)`,
      { id },
    );
    const result = await connection.execute('DELETE FROM provinces WHERE id = :id', { id });
    if (!result.rowsAffected) throw new HttpError(404, 'Province not found');
  });

  res.status(204).end();
});

export const createPlace = asyncHandler(async (req: Request, res: Response) => {
  const data = placeSchema.parse(req.body);
  const id = await insertReturningId(
    `INSERT INTO places (province_id, name, category, description, entry_fee_usd, budget_tier, latitude, longitude, image_url)
     VALUES (:provinceId, :name, :category, :description, :entryFeeUsd, :budgetTier, :latitude, :longitude, :imageUrl)
     RETURNING id INTO :id`,
    { ...data, imageUrl: data.imageUrl || null },
  );
  res.status(201).json({ id });
});

export const updatePlace = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);
  const data = placeSchema.parse(req.body);

  const affected = await execute(
    `UPDATE places
     SET province_id = :provinceId,
         name = :name,
         category = :category,
         description = :description,
         entry_fee_usd = :entryFeeUsd,
         budget_tier = :budgetTier,
         latitude = :latitude,
         longitude = :longitude,
         image_url = :imageUrl
     WHERE id = :id`,
    { ...data, imageUrl: data.imageUrl || null, id },
  );

  if (affected === 0) throw new HttpError(404, 'Place not found');
  res.json({ id });
});

export const deletePlace = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);

  await withTransaction(async (connection) => {
    await connection.execute(
      `DELETE FROM saved_trip_items WHERE item_type = 'place' AND item_id = :id`,
      { id },
    );
    const result = await connection.execute('DELETE FROM places WHERE id = :id', { id });
    if (!result.rowsAffected) throw new HttpError(404, 'Place not found');
  });

  res.status(204).end();
});

export const createFood = asyncHandler(async (req: Request, res: Response) => {
  const data = foodSchema.parse(req.body);
  const id = await insertReturningId(
    `INSERT INTO local_foods (province_id, name, khmer_name, pronunciation, description, ingredients, spice_level, avg_price_usd, budget_tier, image_url)
     VALUES (:provinceId, :name, :khmerName, :pronunciation, :description, :ingredients, :spiceLevel, :avgPriceUsd, :budgetTier, :imageUrl)
     RETURNING id INTO :id`,
    { ...data, imageUrl: data.imageUrl || null },
  );
  res.status(201).json({ id });
});

export const updateFood = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);
  const data = foodSchema.parse(req.body);

  const affected = await execute(
    `UPDATE local_foods
     SET province_id = :provinceId,
         name = :name,
         khmer_name = :khmerName,
         pronunciation = :pronunciation,
         description = :description,
         ingredients = :ingredients,
         spice_level = :spiceLevel,
         avg_price_usd = :avgPriceUsd,
         budget_tier = :budgetTier,
         image_url = :imageUrl
     WHERE id = :id`,
    { ...data, imageUrl: data.imageUrl || null, id },
  );

  if (affected === 0) throw new HttpError(404, 'Food not found');
  res.json({ id });
});

export const deleteFood = asyncHandler(async (req: Request, res: Response) => {
  const id = idSchema.parse(req.params.id);

  await withTransaction(async (connection) => {
    await connection.execute(
      `DELETE FROM saved_trip_items WHERE item_type = 'food' AND item_id = :id`,
      { id },
    );
    const result = await connection.execute('DELETE FROM local_foods WHERE id = :id', { id });
    if (!result.rowsAffected) throw new HttpError(404, 'Food not found');
  });

  res.status(204).end();
});

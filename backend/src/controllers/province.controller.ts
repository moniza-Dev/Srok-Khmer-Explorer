import type { Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/db';
import type { FoodRow, PlaceRow, ProvinceRow } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

const slugSchema = z.string().trim().min(1).max(140);

export const listProvinces = asyncHandler(async (_req: Request, res: Response) => {
  const rows = await query<ProvinceRow>(
    `SELECT p.id,
            p.name,
            p.slug,
            p.region,
            p.description,
            p.best_season AS "bestSeason",
            p.travel_tips AS "travelTips",
            p.latitude,
            p.longitude,
            p.image_url AS "imageUrl",
            (SELECT COUNT(*) FROM places pl WHERE pl.province_id = p.id AND pl.category = 'visit') AS "visitCount",
            (SELECT COUNT(*) FROM places pl WHERE pl.province_id = p.id AND pl.category = 'play') AS "playCount",
            (SELECT COUNT(*) FROM local_foods f WHERE f.province_id = p.id) AS "foodCount"
     FROM provinces p
     ORDER BY p.name`,
  );

  res.json(rows);
});

export const getProvinceBySlug = asyncHandler(async (req: Request, res: Response) => {
  const slug = slugSchema.parse(req.params.slug);

  const provinceRows = await query<ProvinceRow>(
    `SELECT p.id,
            p.name,
            p.slug,
            p.region,
            p.description,
            p.best_season AS "bestSeason",
            p.travel_tips AS "travelTips",
            p.latitude,
            p.longitude,
            p.image_url AS "imageUrl"
     FROM provinces p
     WHERE p.slug = :slug`,
    { slug },
  );

  const province = provinceRows[0];
  if (!province) throw new HttpError(404, 'Province not found');

  const places = await query<PlaceRow>(
    `SELECT p.id,
            p.province_id AS "provinceId",
            p.name,
            p.category,
            p.description,
            p.entry_fee_usd AS "entryFeeUsd",
            p.budget_tier AS "budgetTier",
            p.latitude,
            p.longitude,
            p.image_url AS "imageUrl",
            p.popularity AS "popularity"
     FROM places p
     WHERE p.province_id = :provinceId
     ORDER BY p.category, p.popularity, p.name`,
    { provinceId: province.id },
  );

  const foods = await query<FoodRow>(
    `SELECT f.id,
            f.province_id AS "provinceId",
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
     WHERE f.province_id = :provinceId
     ORDER BY f.name`,
    { provinceId: province.id },
  );

  res.json({
    province,
    placesToVisit: places.filter((place) => place.category === 'visit'),
    thingsToDo: places.filter((place) => place.category === 'play'),
    foods,
  });
});

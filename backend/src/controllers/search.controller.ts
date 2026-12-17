import type { Request, Response } from 'express';
import { z } from 'zod';
import { query } from '../config/db';
import type { FoodRow, PlaceRow } from '../types';
import { asyncHandler } from '../utils/asyncHandler';

const searchSchema = z.object({
  q: z.string().trim().max(100).default(''),
  category: z.enum(['visit', 'play', 'food']).optional(),
  budgetTier: z.enum(['budget', 'comfort', 'premium']).optional(),
});

export const searchPlacesAndFoods = asyncHandler(async (req: Request, res: Response) => {
  const params = searchSchema.parse({
    q: typeof req.query.q === 'string' ? req.query.q : '',
    category:
      typeof req.query.category === 'string' && req.query.category.length > 0
        ? req.query.category
        : undefined,
    budgetTier:
      typeof req.query.budget_tier === 'string' && req.query.budget_tier.length > 0
        ? req.query.budget_tier
        : undefined,
  });

  const includePlaces = params.category !== 'food';
  const includeFoods = params.category !== 'visit' && params.category !== 'play';
  const like = `%${params.q.toLowerCase()}%`;

  let places: PlaceRow[] = [];
  if (includePlaces) {
    const where = ['1 = 1'];
    const binds: Record<string, unknown> = {};
    if (params.q) {
      where.push('(LOWER(p.name) LIKE :q OR LOWER(pr.name) LIKE :q)');
      binds.q = like;
    }
    if (params.category) {
      where.push('p.category = :category');
      binds.category = params.category;
    }
    if (params.budgetTier) {
      where.push('p.budget_tier = :budgetTier');
      binds.budgetTier = params.budgetTier;
    }

    places = await query<PlaceRow>(
      `SELECT p.id,
              p.province_id AS "provinceId",
              pr.name AS "provinceName",
              pr.slug AS "provinceSlug",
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
       JOIN provinces pr ON pr.id = p.province_id
       WHERE ${where.join(' AND ')}
       ORDER BY p.name
       FETCH FIRST 50 ROWS ONLY`,
      binds,
    );
  }

  let foods: FoodRow[] = [];
  if (includeFoods) {
    const where = ['1 = 1'];
    const binds: Record<string, unknown> = {};
    if (params.q) {
      where.push('(LOWER(f.name) LIKE :q OR LOWER(pr.name) LIKE :q OR LOWER(f.pronunciation) LIKE :q)');
      binds.q = like;
    }
    if (params.budgetTier) {
      where.push('f.budget_tier = :budgetTier');
      binds.budgetTier = params.budgetTier;
    }

    foods = await query<FoodRow>(
      `SELECT f.id,
              f.province_id AS "provinceId",
              pr.name AS "provinceName",
              pr.slug AS "provinceSlug",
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
       WHERE ${where.join(' AND ')}
       ORDER BY f.name
       FETCH FIRST 50 ROWS ONLY`,
      binds,
    );
  }

  res.json({ query: params.q, places, foods });
});

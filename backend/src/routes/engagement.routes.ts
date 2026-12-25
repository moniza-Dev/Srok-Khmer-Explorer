import { Router, type Request, type Response, type NextFunction } from 'express';
import { execute, query } from '../config/db';
import { requireAuth } from '../middleware/auth';
import { HttpError } from '../utils/httpError';

export const engagementRoutes = Router();

type Handler = (req: Request, res: Response) => Promise<void>;
const safe = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};

function placeId(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid place');
  return id;
}

// Public: average rating and number of ratings for every rated place.
engagementRoutes.get('/ratings', safe(async (_req, res) => {
  res.json(await query(
    `SELECT place_id AS "placeId", ROUND(AVG(stars), 1) AS "average", COUNT(*) AS "count"
     FROM place_ratings GROUP BY place_id`,
  ));
}));

// The logged-in user's saved places and own ratings.
engagementRoutes.get('/mine', requireAuth, safe(async (req, res) => {
  const binds = { userId: req.user!.id };
  const favorites = await query(
    `SELECT p.id, p.name, p.category, p.description, p.entry_fee_usd AS "entryFeeUsd",
            p.budget_tier AS "budgetTier", p.image_url AS "imageUrl", p.popularity,
            v.name AS "provinceName", v.slug AS "provinceSlug"
     FROM place_favorites f
     JOIN places p ON p.id = f.place_id
     JOIN provinces v ON v.id = p.province_id
     WHERE f.user_id = :userId
     ORDER BY p.name`,
    binds,
  );
  const ratings = await query(
    `SELECT place_id AS "placeId", stars FROM place_ratings WHERE user_id = :userId`,
    binds,
  );
  res.json({ favorites, ratings });
}));

engagementRoutes.put('/favorites/:id', requireAuth, safe(async (req, res) => {
  await execute(
    `MERGE INTO place_favorites f
     USING (SELECT id FROM places WHERE id = :placeId) p
     ON (f.place_id = p.id AND f.user_id = :userId)
     WHEN NOT MATCHED THEN INSERT (user_id, place_id) VALUES (:userId, p.id)`,
    { userId: req.user!.id, placeId: placeId(req) },
  );
  res.status(204).end();
}));

engagementRoutes.delete('/favorites/:id', requireAuth, safe(async (req, res) => {
  await execute('DELETE FROM place_favorites WHERE user_id = :userId AND place_id = :placeId', {
    userId: req.user!.id,
    placeId: placeId(req),
  });
  res.status(204).end();
}));

engagementRoutes.put('/ratings/:id', requireAuth, safe(async (req, res) => {
  const stars = Number(req.body?.stars);
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new HttpError(400, 'Stars must be 1 to 5');
  await execute(
    `MERGE INTO place_ratings r
     USING (SELECT id FROM places WHERE id = :placeId) p
     ON (r.place_id = p.id AND r.user_id = :userId)
     WHEN MATCHED THEN UPDATE SET r.stars = :stars
     WHEN NOT MATCHED THEN INSERT (user_id, place_id, stars) VALUES (:userId, p.id, :stars)`,
    { userId: req.user!.id, placeId: placeId(req), stars },
  );
  res.status(204).end();
}));

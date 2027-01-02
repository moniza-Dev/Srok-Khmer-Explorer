import { Router, type Request, type Response, type NextFunction } from 'express';
import { execute, query } from '../config/db';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { HttpError } from '../utils/httpError';

export const reviewRoutes = Router();

type Handler = (req: Request, res: Response) => Promise<void>;
const safe = (fn: Handler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res).catch(next);
};
// Guests can read. A valid token only adds "liked by me" and "mine".
const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  if (req.headers.authorization) requireAuth(req, res, () => next());
  else next();
};
const PAGE_SIZE = 5;
const BY_SLUG = 'r.province_id = (SELECT id FROM provinces WHERE slug = :slug)';

// Public: average stars and number of reviews for every reviewed province.
reviewRoutes.get('/', safe(async (_req, res) => {
  res.json(await query(
    `SELECT p.slug AS "slug", ROUND(AVG(r.stars), 1) AS "average", COUNT(*) AS "count"
     FROM province_reviews r JOIN provinces p ON p.id = r.province_id
     GROUP BY p.slug`,
  ));
}));

// These must stay above '/:slug', or "all" and "reported" would be read as provinces.
const adminList = (where: string, order: string) => safe(async (_req, res) => {
  res.json(await query(
    `SELECT r.id AS "id", u.name AS "author", p.name AS "province", r.stars AS "stars", r.body AS "body",
            r.photo AS "photo", TO_CHAR(r.created_at, 'YYYY-MM-DD') AS "date",
            (SELECT COUNT(*) FROM review_reports x WHERE x.review_id = r.id) AS "reports"
     FROM province_reviews r
     JOIN users u ON u.id = r.user_id
     JOIN provinces p ON p.id = r.province_id
     ${where}
     ORDER BY ${order}
     FETCH FIRST 50 ROWS ONLY`,
  ));
});
reviewRoutes.get('/all', requireAuth, requireAdmin, adminList('', 'r.created_at DESC'));
reviewRoutes.get('/reported', requireAuth, requireAdmin, adminList(
  'WHERE EXISTS (SELECT 1 FROM review_reports x WHERE x.review_id = r.id)',
  '"reports" DESC, r.created_at DESC',
));

reviewRoutes.get('/:slug', optionalAuth, safe(async (req, res) => {
  const slug = req.params.slug;
  const page = Math.max(1, Math.floor(Number(req.query.page)) || 1);
  const [summary] = await query<{ total: number; average: number | null }>(
    `SELECT COUNT(*) AS "total", ROUND(AVG(r.stars), 1) AS "average"
     FROM province_reviews r WHERE ${BY_SLUG}`,
    { slug },
  );
  const items = await query(
    `SELECT r.id, u.name AS "author", r.stars, r.body, r.photo,
            TO_CHAR(r.created_at, 'YYYY-MM-DD') AS "date",
            (SELECT COUNT(*) FROM review_likes l WHERE l.review_id = r.id) AS "likes",
            (SELECT COUNT(*) FROM review_likes l WHERE l.review_id = r.id AND l.user_id = :viewer) AS "liked",
            CASE WHEN r.user_id = :viewer THEN 1 ELSE 0 END AS "mine"
     FROM province_reviews r JOIN users u ON u.id = r.user_id
     WHERE ${BY_SLUG}
     ORDER BY "likes" DESC, r.created_at DESC
     OFFSET :skip ROWS FETCH NEXT :take ROWS ONLY`,
    { slug, viewer: req.user?.id ?? 0, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE },
  );
  res.json({ ...summary, pages: Math.max(1, Math.ceil(summary.total / PAGE_SIZE)), items });
}));

reviewRoutes.post('/:slug', requireAuth, safe(async (req, res) => {
  const stars = Number(req.body?.stars);
  const body = String(req.body?.body ?? '').trim();
  const photo = req.body?.photo ? String(req.body.photo) : null;
  if (!Number.isInteger(stars) || stars < 1 || stars > 5) throw new HttpError(400, 'Stars must be 1 to 5');
  if (!body || body.length > 1000) throw new HttpError(400, 'Write 1 to 1000 characters');
  if (photo && (photo.length > 700_000 || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))) {
    throw new HttpError(400, 'Photo is too large or not supported');
  }
  try {
    // VALUES, not INSERT ... SELECT, so that a long photo string can be bound to the CLOB.
    await execute(
      `INSERT INTO province_reviews (user_id, province_id, stars, body, photo)
       VALUES (:author, (SELECT id FROM provinces WHERE slug = :slug), :stars, :body, :photo)`,
      { author: req.user!.id, stars, body, photo, slug: req.params.slug },
    );
  } catch (error) {
    if ((error as { errorNum?: number }).errorNum === 1400) throw new HttpError(404, 'Province not found');
    if ((error as { errorNum?: number }).errorNum === 1) {
      throw new HttpError(409, 'You already reviewed this province. Delete it to write a new one.');
    }
    throw error;
  }
  res.status(201).end();
}));

function reviewId(req: Request): number {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'Invalid review');
  return id;
}

reviewRoutes.put('/:id/like', requireAuth, safe(async (req, res) => {
  const binds = { viewer: req.user!.id, review: reviewId(req) };
  // Pressing again removes the like.
  const removed = await execute('DELETE FROM review_likes WHERE user_id = :viewer AND review_id = :review', binds);
  if (!removed) {
    await execute(
      'INSERT INTO review_likes (user_id, review_id) SELECT :viewer, id FROM province_reviews WHERE id = :review',
      binds,
    );
  }
  res.status(204).end();
}));

reviewRoutes.post('/:id/report', requireAuth, safe(async (req, res) => {
  try {
    await execute(
      'INSERT INTO review_reports (user_id, review_id) SELECT :viewer, id FROM province_reviews WHERE id = :review',
      { viewer: req.user!.id, review: reviewId(req) },
    );
  } catch (error) {
    // Reporting twice is fine.
    if ((error as { errorNum?: number }).errorNum !== 1) throw error;
  }
  res.status(204).end();
}));

// Admin keeps a review: clear its reports.
reviewRoutes.delete('/:id/reports', requireAuth, requireAdmin, safe(async (req, res) => {
  await execute('DELETE FROM review_reports WHERE review_id = :review', { review: reviewId(req) });
  res.status(204).end();
}));

// Owners can delete their review; admins can delete any.
reviewRoutes.delete('/:id', requireAuth, safe(async (req, res) => {
  await execute(
    'DELETE FROM province_reviews WHERE id = :review AND (user_id = :viewer OR :isAdmin = 1)',
    { review: reviewId(req), viewer: req.user!.id, isAdmin: req.user!.role === 'admin' ? 1 : 0 },
  );
  res.status(204).end();
}));

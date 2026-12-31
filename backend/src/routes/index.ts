import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { adminRoutes } from './admin.routes';
import { authRoutes } from './auth.routes';
import { budgetRoutes } from './budget.routes';
import { engagementRoutes } from './engagement.routes';
import { provinceRoutes } from './province.routes';
import { reviewRoutes } from './reviews.routes';
import { searchRoutes } from './search.routes';
import { tripRoutes } from './trip.routes';

export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'srok-khmer-api' });
});

apiRouter.use('/auth', authRoutes);
apiRouter.use('/provinces', provinceRoutes);
apiRouter.use('/reviews', reviewRoutes);
apiRouter.use('/search', searchRoutes);
apiRouter.use('/budget', budgetRoutes);
apiRouter.use('/engagement', engagementRoutes);
apiRouter.use('/trips', requireAuth, tripRoutes);
apiRouter.use('/admin', requireAuth, requireAdmin, adminRoutes);

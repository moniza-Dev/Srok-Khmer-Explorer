import { Router } from 'express';
import { recommendBudget } from '../controllers/budget.controller';

export const budgetRoutes = Router();

budgetRoutes.post('/recommend', recommendBudget);

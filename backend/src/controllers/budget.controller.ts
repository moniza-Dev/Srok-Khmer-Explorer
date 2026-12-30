import type { Request, Response } from 'express';
import { z } from 'zod';
import { buildRecommendation } from '../services/budget.service';
import { asyncHandler } from '../utils/asyncHandler';

const budgetSchema = z.object({
  totalBudgetUsd: z.coerce.number().positive().max(100000),
  days: z.coerce.number().int().min(1).max(365),
  includeHotel: z.boolean().default(false),
  provinceSlug: z.string().max(100).optional(),
  secondProvinceSlug: z.string().max(100).optional(),
});

export const recommendBudget = asyncHandler(async (req: Request, res: Response) => {
  const input = budgetSchema.parse(req.body);
  const recommendation = await buildRecommendation(input);
  res.json(recommendation);
});
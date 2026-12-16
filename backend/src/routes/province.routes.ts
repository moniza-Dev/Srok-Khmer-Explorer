import { Router } from 'express';
import { getProvinceBySlug, listProvinces } from '../controllers/province.controller';

export const provinceRoutes = Router();

provinceRoutes.get('/', listProvinces);
provinceRoutes.get('/:slug', getProvinceBySlug);

import { Router } from 'express';
import { searchPlacesAndFoods } from '../controllers/search.controller';

export const searchRoutes = Router();

searchRoutes.get('/', searchPlacesAndFoods);

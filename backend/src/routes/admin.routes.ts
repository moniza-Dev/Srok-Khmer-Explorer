import { Router } from 'express';
import {
  createFood,
  createPlace,
  createProvince,
  deleteFood,
  deletePlace,
  deleteProvince,
  listFoodsAdmin,
  listPlacesAdmin,
  updateFood,
  updatePlace,
  updateProvince,
} from '../controllers/admin.controller';

export const adminRoutes = Router();

adminRoutes.post('/provinces', createProvince);
adminRoutes.put('/provinces/:id', updateProvince);
adminRoutes.delete('/provinces/:id', deleteProvince);

adminRoutes.get('/places', listPlacesAdmin);
adminRoutes.post('/places', createPlace);
adminRoutes.put('/places/:id', updatePlace);
adminRoutes.delete('/places/:id', deletePlace);

adminRoutes.get('/foods', listFoodsAdmin);
adminRoutes.post('/foods', createFood);
adminRoutes.put('/foods/:id', updateFood);
adminRoutes.delete('/foods/:id', deleteFood);

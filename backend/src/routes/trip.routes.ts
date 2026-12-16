import { Router } from 'express';
import {
  addTripItems,
  createTrip,
  exportTripPdf,
  getTrip,
  listTrips,
} from '../controllers/trip.controller';

export const tripRoutes = Router();

tripRoutes.post('/', createTrip);
tripRoutes.get('/', listTrips);
tripRoutes.get('/:id/export-pdf', exportTripPdf);
tripRoutes.get('/:id', getTrip);
tripRoutes.post('/:id/items', addTripItems);

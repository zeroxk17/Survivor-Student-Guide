import { Router } from 'express';
import {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
} from '../controllers/restaurant.controller';
import reviewRoutes from './review.routes';

const router = Router();

router.get('/', getRestaurants);
router.post('/', createRestaurant);             // ← nuevo
router.get('/:id', getRestaurantById);          // ← nuevo

router.use('/:id_restaurante/resenas', reviewRoutes);

export default router;
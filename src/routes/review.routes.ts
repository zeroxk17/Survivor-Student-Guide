import { Router } from 'express';
import { createReview, getReviewsByRestaurant } from '../controllers/review.controller';

// mergeParams: true → permite acceder a :id_restaurante desde el router padre
const router = Router({ mergeParams: true });

/**
 * POST /restaurantes/:id_restaurante/resenas
 * Crea una nueva reseña para el restaurante indicado.
 */
router.post('/', createReview);

/**
 * GET /restaurantes/:id_restaurante/resenas
 * Retorna la sección "Comentarios del Estudiante" del restaurante.
 */
router.get('/', getReviewsByRestaurant);

export default router;

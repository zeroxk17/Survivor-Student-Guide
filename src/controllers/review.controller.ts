import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Review from '../models/Review';
import Restaurant from '../models/Restaurant';

/**
 * Valida que el id_restaurante sea un ObjectId válido de MongoDB.
 */
const isValidObjectId = (id: string): boolean => mongoose.Types.ObjectId.isValid(id);

/**
 * POST /restaurantes/:id_restaurante/resenas
 * Crea una nueva reseña para un restaurante específico.
 * Valida estrictamente que "usuario" y "comentario" no estén vacíos.
 */
export const createReview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id_restaurante } = req.params;
    const { usuario, comentario } = req.body;

    // --- Validación del ID de restaurante ---
    if (!isValidObjectId(id_restaurante)) {
      res.status(400).json({
        success: false,
        message: 'El ID del restaurante no tiene un formato válido',
      });
      return;
    }

    // --- Validación estricta del payload ---
    const errores: string[] = [];

    if (usuario === undefined || usuario === null || String(usuario).trim() === '') {
      errores.push('El campo "usuario" es obligatorio y no puede estar vacío');
    }

    if (comentario === undefined || comentario === null || String(comentario).trim() === '') {
      errores.push('El campo "comentario" es obligatorio y no puede estar vacío');
    }

    if (errores.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Errores de validación',
        errores,
      });
      return;
    }

    // --- Verificar que el restaurante exista ---
    const restaurante = await Restaurant.findById(id_restaurante);
    if (!restaurante) {
      res.status(404).json({
        success: false,
        message: `No se encontró un restaurante con el ID: ${id_restaurante}`,
      });
      return;
    }

    // --- Crear la reseña ---
    const nuevaResena = await Review.create({
      id_restaurante,
      usuario: String(usuario).trim(),
      comentario: String(comentario).trim(),
      fecha: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Reseña creada exitosamente',
      data: nuevaResena,
    });
  } catch (error) {
    console.error('[createReview]', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al crear la reseña',
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};

/**
 * GET /restaurantes/:id_restaurante/resenas
 * Devuelve la sección "Comentarios del Estudiante" del restaurante seleccionado.
 */
export const getReviewsByRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id_restaurante } = req.params;

    if (!isValidObjectId(id_restaurante)) {
      res.status(400).json({
        success: false,
        message: 'El ID del restaurante no tiene un formato válido',
      });
      return;
    }

    // --- Verificar que el restaurante exista ---
    const restaurante = await Restaurant.findById(id_restaurante);
    if (!restaurante) {
      res.status(404).json({
        success: false,
        message: `No se encontró un restaurante con el ID: ${id_restaurante}`,
      });
      return;
    }

    // --- Obtener reseñas ordenadas por fecha descendente ---
    const resenas = await Review.find({ id_restaurante }).sort({ fecha: -1 });

    res.status(200).json({
      success: true,
      seccion: 'Comentarios del Estudiante',
      restaurante: {
        id: restaurante._id,
        nombre: restaurante.nombre,
        tipo_comida: restaurante.tipo_comida,
      },
      count: resenas.length,
      data: resenas,
    });
  } catch (error) {
    console.error('[getReviewsByRestaurant]', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al obtener las reseñas',
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};

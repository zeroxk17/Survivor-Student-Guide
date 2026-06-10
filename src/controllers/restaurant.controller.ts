import { Request, Response } from 'express';
import mongoose from 'mongoose';
import Restaurant from '../models/Restaurant';

const isValidObjectId = (id: string): boolean => mongoose.Types.ObjectId.isValid(id);

/**
 * GET /restaurantes
 * Obtiene la lista completa de restaurantes registrados.
 */
export const getRestaurants = async (req: Request, res: Response): Promise<void> => {
  try {
    const { precio } = req.query;
    const query: any = {};
    const filtros_aplicados: any = {};

    if (precio !== undefined) {
      if (typeof precio === 'string' && ['$', '$$', '$$$'].includes(precio)) {
        query.precio = precio;
        filtros_aplicados.precio = precio;
      } else {
        res.status(400).json({
          success: false,
          message: 'El precio para filtrar debe ser $, $$ o $$$',
        });
        return;
      }
    }

    const restaurantes = await Restaurant.find(query).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: restaurantes.length,
      filtros_aplicados,
      data: restaurantes,
    });
  } catch (error) {
    console.error('[getRestaurants]', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al obtener restaurantes',
    });
  }
};

/**
 * GET /restaurantes/:id
 * Busca un restaurante específico y muestra su detalle, imágenes y menú.
 */
export const getRestaurantById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: 'El ID proporcionado no tiene un formato válido',
      });
      return;
    }

    const restaurante = await Restaurant.findById(id);
    if (!restaurante) {
      res.status(404).json({
        success: false,
        message: `No se encontró ningún restaurante con el ID: ${id}`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: restaurante,
    });
  } catch (error) {
    console.error('[getRestaurantById]', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al buscar el restaurante',
    });
  }
};

/**
 * POST /restaurantes
 * Crea y guarda un nuevo restaurante con su menú e imágenes correspondientes.
 */
export const createRestaurant = async (req: Request, res: Response): Promise<void> => {
  try {
    // Tomamos todos los parámetros del cuerpo de la petición
    const { 
      nombre, 
      precio, 
      distancia, 
      tipo_comida, 
      coordenadas, 
      horario_atencion, 
      imagen_restaurante, 
      menu 
    } = req.body;

    // Validación manual rápida de objetos anidados obligatorios antes de mandar a Mongoose
    if (!coordenadas || coordenadas.lat === undefined || coordenadas.lng === undefined) {
      res.status(400).json({
        success: false,
        message: 'Las coordenadas (lat y lng) son obligatorias para ubicar el restaurante.',
      });
      return;
    }

    // Mongoose se encargará de disparar los mensajes de error definidos en el esquema si algo falta
    const nuevoRestaurante = await Restaurant.create({
      nombre,
      precio,
      distancia,
      tipo_comida,
      coordenadas,
      horario_atencion,
      imagen_restaurante,
      menu: menu || [] // Si no se envía menú, se inicializa como un arreglo vacío
    });

    res.status(201).json({
      success: true,
      message: 'Restaurante registrado con éxito en Survivor Student Guide',
      data: nuevoRestaurante,
    });
  } catch (error) {
    console.error('[createRestaurant]', error);
    
    // Si es un error de validación de Mongoose, lo estructuramos de forma limpia
    if (error instanceof mongoose.Error.ValidationError) {
      const errores = Object.values(error.errors).map(err => err.message);
      res.status(400).json({
        success: false,
        message: 'Errores de validación al crear el restaurante',
        errores,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor al registrar el restaurante',
      error: error instanceof Error ? error.message : 'Error desconocido',
    });
  }
};
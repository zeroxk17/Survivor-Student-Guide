import { Schema, model } from 'mongoose';
import { IRestaurant } from '../interfaces/IRestaurant';

const MenuItemSchema = new Schema(
  {
    platillo: {
      type: String,
      required: [true, 'El nombre del platillo es obligatorio'],
      trim: true,
    },
    precio_platillo: {
      type: Number,
      required: [true, 'El precio del platillo es obligatorio'],
    },
    descripcion: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const RestaurantSchema = new Schema<IRestaurant>(
  {
    nombre: {
      type: String,
      required: [true, 'El nombre del restaurante es obligatorio'],
      trim: true,
    },
    precio: {
      type: String,
      enum: {
        values: ['$', '$$', '$$$'],
        message: 'El precio debe ser $, $$ o $$$',
      },
      required: [true, 'El rango de precio es obligatorio'],
    },
    distancia: {
      type: Number,
      required: [true, 'La distancia es obligatoria'],
      min: [0, 'La distancia no puede ser negativa'],
    },
    tipo_comida: {
      type: String,
      required: [true, 'El tipo de comida es obligatorio'],
      trim: true,
    },
    coordenadas: {
      lat: {
        type: Number,
        required: [true, 'La latitud es obligatoria'],
      },
      lng: {
        type: Number,
        required: [true, 'La longitud es obligatoria'],
      },
    },
    horario_atencion: {
      type: String,
      required: [true, 'El horario de atención es obligatorio'],
      trim: true,
    },
    imagen_restaurante: {
      type: String,
      required: [true, 'La imagen del restaurante es obligatoria'],
      trim: true,
    },
    menu: {
      type: [MenuItemSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model<IRestaurant>('Restaurant', RestaurantSchema);

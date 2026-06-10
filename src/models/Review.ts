import { Schema, model } from 'mongoose';
import { IReview } from '../interfaces/IReview';

const ReviewSchema = new Schema<IReview>(
  {
    id_restaurante: {
      type: Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'El ID del restaurante es obligatorio'],
      index: true,
    },
    usuario: {
      type: String,
      required: [true, 'El campo usuario es obligatorio'],
      trim: true,
      minlength: [2, 'El nombre de usuario debe tener al menos 2 caracteres'],
    },
    comentario: {
      type: String,
      required: [true, 'El comentario es obligatorio'],
      trim: true,
      minlength: [1, 'El comentario no puede estar vacío'],
    },
    fecha: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export default model<IReview>('Review', ReviewSchema);

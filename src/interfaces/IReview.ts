import { Document, Types } from 'mongoose';

export interface IReview extends Document {
  id_restaurante: Types.ObjectId;
  usuario: string;
  comentario: string;
  fecha: Date;
}

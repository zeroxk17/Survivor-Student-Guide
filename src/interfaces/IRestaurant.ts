import { Document } from 'mongoose';

export type PrecioType = '$' | '$$' | '$$$';

export interface ICoordenadas {
  lat: number;
  lng: number;
}

export interface IMenuItem {
  platillo: string;
  precio_platillo: number;
  descripcion: string;
}

export interface IRestaurant extends Document {
  nombre: string;
  precio: PrecioType;
  distancia: number;
  tipo_comida: string;
  coordenadas: ICoordenadas;
  horario_atencion: string;
  imagen_restaurante: string;
  menu: IMenuItem[];
}

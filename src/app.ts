import express, { Application } from 'express';
import path from 'path';
import dotenv from 'dotenv';

import connectDB from './config/database';
import restaurantRoutes from './routes/restaurant.routes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';

// Cargar variables de entorno antes de cualquier otra importación
dotenv.config();

const app: Application = express();

// ─── Conexión a la base de datos ─────────────────────────────────────────────
connectDB();

// ─── Middlewares globales ─────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ─── Archivos estáticos del frontend ─────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'public')));

// ─── Rutas ────────────────────────────────────────────────────────────────────
app.use('/restaurantes', restaurantRoutes);

// ─── Ruta de salud (útil para CI/CD y load balancers) ─────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'OK', proyecto: 'Survivor Student Guide' });
});

// ─── Manejo de errores (siempre al final) ────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

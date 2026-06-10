import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
}

/**
 * Middleware global de manejo de errores.
 * Debe registrarse al FINAL de todos los middlewares en app.ts.
 */
export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  const statusCode = err.statusCode ?? 500;

  console.error(`[ErrorHandler] ${statusCode} - ${err.message}`);

  res.status(statusCode).json({
    success: false,
    message: err.message ?? 'Error interno del servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

/**
 * Middleware para rutas no encontradas (404).
 */
export const notFoundHandler = (_req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    message: 'El recurso solicitado no existe en esta API',
  });
};

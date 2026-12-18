import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../errors/AppError';

const allowedOrigins = new Set(env.corsOrigins.map((origin) => origin.toLowerCase()));

export function corsOriginGuard(req: Request, _res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  if (allowedOrigins.has(origin.trim().toLowerCase())) {
    next();
    return;
  }
  next(AppError.forbidden('Origin not allowed'));
}

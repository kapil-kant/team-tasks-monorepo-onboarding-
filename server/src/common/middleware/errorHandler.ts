import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { logger } from '../../lib/logger';
import { AppError } from '../errors/AppError';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.status).json({ success: false, error: { code: err.code, message: err.message } });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ success: false, error: { code: 'BAD_REQUEST', message: err.issues[0]?.message ?? 'Invalid request' } });
    return;
  }
  logger.error('Unhandled error', { error: err instanceof Error ? err.message : String(err) });
  res.status(500).json({ success: false, error: { code: 'INTERNAL', message: 'Something went wrong' } });
}

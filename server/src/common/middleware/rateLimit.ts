import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../errors/AppError';

const WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(req: Request, _res: Response, next: NextFunction): void {
  const key = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    next();
    return;
  }
  entry.count += 1;
  if (entry.count > env.rateLimitPerMinute) {
    next(new AppError(429, 'RATE_LIMITED', 'Too many requests, try again in a minute'));
    return;
  }
  next();
}

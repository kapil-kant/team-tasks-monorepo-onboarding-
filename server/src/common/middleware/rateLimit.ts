import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { AppError } from '../errors/AppError';

const WINDOW_MS = 60_000;
const MAX_TRACKED_CLIENTS = 10_000;
const hits = new Map<string, { count: number; resetAt: number }>();

function pruneExpired(now: number): void {
  for (const [key, entry] of hits) {
    if (entry.resetAt <= now) {
      hits.delete(key);
    }
  }
}

/** Frees one slot by dropping the entries closest to expiry. */
function evictOldest(): void {
  if (hits.size < MAX_TRACKED_CLIENTS) {
    return;
  }
  const oldestFirst = [...hits.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
  const excess = hits.size - MAX_TRACKED_CLIENTS + 1;
  for (let i = 0; i < excess; i += 1) {
    const victim = oldestFirst[i];
    if (victim) {
      hits.delete(victim[0]);
    }
  }
}

setInterval(() => pruneExpired(Date.now()), WINDOW_MS).unref();

export function rateLimit(req: Request, _res: Response, next: NextFunction): void {
  const key = req.ip ?? 'unknown';
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    pruneExpired(now);
    evictOldest();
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

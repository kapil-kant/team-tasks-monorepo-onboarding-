import { Response } from 'express';
import { PaginatedResult } from '../pagination';

export function sendOk<T>(res: Response, data: T, status = 200): void {
  res.status(status).json({ success: true, data });
}

export function sendPage<T>(res: Response, result: PaginatedResult<T>): void {
  res.status(200).json({ success: true, ...result });
}

import { randomUUID } from 'crypto';
import { NextFunction, Request, Response } from 'express';

export const CORRELATION_HEADER = 'x-correlation-id';

export function correlationId(req: Request, res: Response, next: NextFunction): void {
  const id = req.header(CORRELATION_HEADER) ?? randomUUID();
  res.setHeader(CORRELATION_HEADER, id);
  next();
}

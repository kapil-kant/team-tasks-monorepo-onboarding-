import { Role } from '@prisma/client';
import { NextFunction, Response } from 'express';
import { AppError } from '../errors/AppError';
import { verifyToken } from '../../lib/jwt';
import { AuthenticatedRequest } from '../types';

export function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(AppError.unauthorized());
    return;
  }
  try {
    req.user = verifyToken(header.slice(7));
    next();
  } catch {
    next(AppError.unauthorized('Invalid or expired token'));
  }
}

export function requireRole(...roles: Role[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(AppError.forbidden());
      return;
    }
    next();
  };
}

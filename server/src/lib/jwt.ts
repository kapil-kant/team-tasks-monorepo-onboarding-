import { Role } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { AuthUser } from '../common/types';
import { env } from '../config/env';

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) {
    throw new Error('JWT_SECRET is not set');
  }
  return value;
}

export function signToken(user: AuthUser): string {
  return jwt.sign({ userId: user.userId, email: user.email, role: user.role }, secret(), { expiresIn: env.tokenLifetimeSeconds });
}

export function verifyToken(token: string): AuthUser {
  const payload = jwt.verify(token, secret()) as { userId: string; email: string; role: Role };
  return { userId: payload.userId, email: payload.email, role: payload.role };
}

import bcrypt from 'bcryptjs';
import { AppError } from '../common/errors/AppError';

const SALT_ROUNDS = 10;

// bcrypt only uses the first 72 bytes of a password, so anything longer is rejected instead of silently ignored.
export const MAX_PASSWORD_BYTES = 72;

function isWithinBcryptLimit(plain: string): boolean {
  return Buffer.byteLength(plain, 'utf8') <= MAX_PASSWORD_BYTES;
}

export function hashPassword(plain: string): Promise<string> {
  if (!isWithinBcryptLimit(plain)) {
    throw AppError.badRequest('Password must be at most 72 bytes');
  }
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function checkPassword(plain: string, hash: string): Promise<boolean> {
  if (!isWithinBcryptLimit(plain)) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(plain, hash);
}

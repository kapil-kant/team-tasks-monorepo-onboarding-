import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

// A fixed bcrypt hash at the same cost as real hashes. Login compares against it
// when the email is unknown so both outcomes take the same time; the result is
// discarded, so the plaintext it was produced from is irrelevant.
export const DUMMY_PASSWORD_HASH = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function checkPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

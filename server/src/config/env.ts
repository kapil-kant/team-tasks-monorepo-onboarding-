export const MIN_TOKEN_LIFETIME_SECONDS = 60;
export const MAX_TOKEN_LIFETIME_SECONDS = 604800;
export const DEFAULT_TOKEN_LIFETIME_SECONDS = 3600;

function parseTokenLifetimeSeconds(raw: string | undefined): number {
  if (raw === undefined) {
    return DEFAULT_TOKEN_LIFETIME_SECONDS;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < MIN_TOKEN_LIFETIME_SECONDS || value > MAX_TOKEN_LIFETIME_SECONDS) {
    throw new Error('JWT_TOKEN_LIFETIME must be a whole number of seconds between 60 and 604800');
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 3001),
  rateLimitPerMinute: Number(process.env.RATE_LIMIT_PER_MINUTE ?? 30),
  tokenLifetimeSeconds: parseTokenLifetimeSeconds(process.env.JWT_TOKEN_LIFETIME),
};

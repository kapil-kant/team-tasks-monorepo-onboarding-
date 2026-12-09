export const env = {
  port: Number(process.env.PORT ?? 3001),
  rateLimitPerMinute: Number(process.env.RATE_LIMIT_PER_MINUTE ?? 30),
};

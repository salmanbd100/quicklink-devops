// All settings come from environment variables (12-factor style)
export const config = {
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgres://quicklink:quicklink@localhost:5432/quicklink',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
  logLevel: process.env.LOG_LEVEL ?? 'info',
};

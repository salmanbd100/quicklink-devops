import { app, log, redis } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';

await redis.connect().catch(() => log.warn('redis unavailable at startup'));
const server = app.listen(config.port, () => log.info({ port: config.port }, 'quicklink api started'));

// graceful shutdown: Docker/Kubernetes send SIGTERM before killing the container
process.on('SIGTERM', () => {
  log.info('SIGTERM received, closing server');
  server.close(async () => {
    await pool.end();
    redis.disconnect();
    process.exit(0);
  });
});

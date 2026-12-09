import express from 'express';
import crypto from 'node:crypto';
import pino from 'pino';
import { Redis } from 'ioredis';
import { config } from './config.js';
import { pool } from './db.js';
import { registry, httpDuration, cacheHits } from './metrics.js';

export const log = pino({ level: config.logLevel });
export const redis = new Redis(config.redisUrl, { lazyConnect: true, maxRetriesPerRequest: 1 });
redis.on('error', (err) => log.warn({ err: err.message }, 'redis error'));

// The cache is optional: if Redis is down we fall back to Postgres (fail open)
async function cacheGet(key) {
  try { return await redis.get(key); } catch { return null; }
}
async function cacheSet(key, value) {
  try { await redis.set(key, value, 'EX', 3600); } catch { /* ignore */ }
}

export const app = express();
app.set('trust proxy', 1);   // trust X-Forwarded-For from nginx/LB
app.use(express.json());

// one JSON log line + one histogram sample per request
app.use((req, res, next) => {
  const end = httpDuration.startTimer();
  res.on('finish', () => {
    const route = req.route?.path ?? 'unmatched';
    end({ method: req.method, route, status: res.statusCode });
    log.info({ method: req.method, path: req.path, status: res.statusCode }, 'request');
  });
  next();
});

app.get('/healthz', (req, res) => res.json({ status: 'ok' }));   // liveness: process is up

app.get('/readyz', async (req, res) => {                          // readiness: can we serve?
  try {
    await pool.query('SELECT 1');           // Postgres is required; Redis is not
    res.json({ status: 'ready', cache: redis.status });
  } catch (err) {
    log.error({ err: err.message }, 'not ready');
    res.status(503).json({ status: 'not ready' });
  }
});

app.get('/metrics', async (req, res) => {
  res.type(registry.contentType).send(await registry.metrics());
});

app.post('/api/links', async (req, res) => {
  const { url } = req.body ?? {};
  if (!URL.canParse(url ?? '')) return res.status(400).json({ error: 'invalid url' });
  const code = crypto.randomBytes(4).toString('base64url');
  await pool.query('INSERT INTO links (code, url) VALUES ($1, $2)', [code, url]);
  res.status(201).json({ code, short: `${config.baseUrl}/${code}` });
});

app.get('/:code', async (req, res) => {
  const { code } = req.params;
  let url = await cacheGet(`link:${code}`);
  cacheHits.inc({ result: url ? 'hit' : 'miss' });
  if (!url) {
    const { rows } = await pool.query('SELECT url FROM links WHERE code = $1', [code]);
    if (rows.length === 0) return res.status(404).json({ error: 'not found' });
    url = rows[0].url;
    await cacheSet(`link:${code}`, url); // cache for 1 hour
  }
  pool.query('UPDATE links SET clicks = clicks + 1 WHERE code = $1', [code]).catch(() => {});
  res.redirect(302, url);
});

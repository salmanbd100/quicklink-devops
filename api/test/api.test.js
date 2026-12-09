import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { app, redis } from '../src/app.js';
import { pool, migrate } from '../src/db.js';

let server, base;
before(async () => {
  await migrate();
  await redis.connect();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { server.close(); await pool.end(); redis.disconnect(); });

test('healthz returns ok', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
});

test('creates a link and redirects to it', async () => {
  const created = await fetch(`${base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'https://example.com' }),
  });
  assert.equal(created.status, 201);
  const { code } = await created.json();
  const res = await fetch(`${base}/${code}`, { redirect: 'manual' });
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://example.com');
});

test('rejects an invalid url', async () => {
  const res = await fetch(`${base}/api/links`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ url: 'not a url' }),
  });
  assert.equal(res.status, 400);
});

import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app, { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';

describe('GET /api/health', () => {
  it('returns status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', service: 'kadak-chai-backend' });
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Not found' } });
  });
});

describe('TRUST_PROXY', () => {
  it('is off by default, so X-Forwarded-For cannot fake the client IP', () => {
    expect(env.TRUST_PROXY).toBe(0);
    expect(createApp().get('trust proxy')).toBe(false);
  });

  it('trusts the configured number of proxies', async () => {
    const original = env.TRUST_PROXY;
    env.TRUST_PROXY = 1;
    try {
      expect(createApp().get('trust proxy')).toBe(1);
      // Two visitors behind the same proxy get separate rate-limit buckets.
      const limited = createApp({ submissionRateLimit: 1 });
      const post = (ip) => request(limited).post('/api/entries').set('X-Forwarded-For', ip).send({});
      await post('203.0.113.1').expect(400); // counted, fails validation
      await post('203.0.113.1').expect(429);
      await post('203.0.113.2').expect(400); // different visitor, own limit
    } finally {
      env.TRUST_PROXY = original;
    }
  });
});

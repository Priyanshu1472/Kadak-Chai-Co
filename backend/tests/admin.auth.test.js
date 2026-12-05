// Admin authentication & authorization with the database MOCKED.
// Test credentials come from vitest.config.js (fake values, test-only).
import { afterEach, describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { env } from '../src/config/env.js';
import { SESSION_COOKIE, hashToken, verifyCredentials } from '../src/services/adminAuthService.js';
import { parseCookies } from '../src/utils/cookies.js';

const app = createApp();
const CREDENTIALS = { username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD };
const ORIGIN = new URL(env.CLIENT_URL).origin;

const PROTECTED = [
  ['get', '/api/admin/session'],
  ['get', '/api/admin/stats'],
  ['get', '/api/admin/submissions'],
  ['get', '/api/admin/submissions/ananya-pune-abc123'],
  ['patch', '/api/admin/submissions/ananya-pune-abc123/status'],
];

function mockSessionStore() {
  vi.spyOn(prisma.adminSession, 'deleteMany').mockResolvedValue({ count: 0 });
  return vi.spyOn(prisma.adminSession, 'create').mockResolvedValue({});
}

afterEach(() => vi.restoreAllMocks());

describe('credentials', () => {
  it('accepts only the exact username AND password', () => {
    expect(verifyCredentials(CREDENTIALS.username, CREDENTIALS.password)).toBe(true);
    expect(verifyCredentials(CREDENTIALS.username, 'wrong-password')).toBe(false);
    expect(verifyCredentials('someone-else', CREDENTIALS.password)).toBe(false);
    expect(verifyCredentials(CREDENTIALS.username.toUpperCase(), CREDENTIALS.password)).toBe(false);
    expect(verifyCredentials('', '')).toBe(false);
  });

  it('rejects everything when admin login is not configured', () => {
    expect(verifyCredentials('a', 'b', { ADMIN_ENABLED: false, ADMIN_USERNAME: 'a', ADMIN_PASSWORD: 'b' })).toBe(false);
  });

  it('stores an HMAC of the token, which changes with SESSION_SECRET', () => {
    const token = 'x'.repeat(43);
    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).not.toContain(token);
    expect(hashToken(token, 'another-secret-another-secret-123')).not.toBe(hashToken(token));
  });
});

describe('POST /api/admin/login', () => {
  it('sets a secure HTTP-only SameSite=Strict session cookie on success', async () => {
    const create = mockSessionStore();
    const res = await request(app).post('/api/admin/login').set('Origin', ORIGIN).send(CREDENTIALS);

    expect(res.status).toBe(200);
    expect(res.body.admin.username).toBe(CREDENTIALS.username);
    expect(res.headers['cache-control']).toBe('no-store');

    const cookie = res.headers['set-cookie'][0];
    expect(cookie).toMatch(new RegExp(`^${SESSION_COOKIE}=[A-Za-z0-9_-]{43};`));
    expect(cookie).toMatch(/; HttpOnly/);
    expect(cookie).toMatch(/; Secure/);
    expect(cookie).toMatch(/; SameSite=Strict/);
    expect(cookie).toMatch(/; Path=\/api\/admin/);
    expect(cookie).toMatch(/; Expires=/);

    // The raw token is only in the cookie: not in the body, not in the database.
    const token = parseCookies(cookie.split(';')[0])[SESSION_COOKIE];
    expect(JSON.stringify(res.body)).not.toContain(token);
    const stored = create.mock.calls[0][0].data;
    expect(stored.tokenHash).toBe(hashToken(token));
    expect(JSON.stringify(stored)).not.toContain(token);
    expect(stored.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('gives the same 401 for a wrong username or a wrong password', async () => {
    const create = mockSessionStore();
    const wrongPass = await request(app).post('/api/admin/login').send({ ...CREDENTIALS, password: 'nope-nope-nope' });
    const wrongUser = await request(app).post('/api/admin/login').send({ ...CREDENTIALS, username: 'root' });

    for (const res of [wrongPass, wrongUser]) {
      expect(res.status).toBe(401);
      expect(res.body.error).toEqual({ code: 'INVALID_CREDENTIALS', message: 'Invalid username or password.' });
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    expect(create).not.toHaveBeenCalled();
  });

  it('validates the body', async () => {
    const res = await request(app).post('/api/admin/login').send({ username: '' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details).sort()).toEqual(['password', 'username']);
  });

  it('rate-limits failed attempts per IP, without counting successful logins', async () => {
    mockSessionStore();
    const limited = createApp({ loginRateLimit: 2 });
    await request(limited).post('/api/admin/login').send(CREDENTIALS).expect(200); // not counted
    await request(limited).post('/api/admin/login').send({ ...CREDENTIALS, password: 'wrong-1' }).expect(401);
    await request(limited).post('/api/admin/login').send({ ...CREDENTIALS, password: 'wrong-2' }).expect(401);
    const blocked = await request(limited).post('/api/admin/login').send(CREDENTIALS);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });

  it('blocks cross-site requests and non-JSON bodies (CSRF protection)', async () => {
    const create = mockSessionStore();
    const evil = await request(app).post('/api/admin/login').set('Origin', 'https://evil.example').send(CREDENTIALS);
    expect(evil.status).toBe(403);

    const form = await request(app).post('/api/admin/login').type('form').send(CREDENTIALS);
    expect(form.status).toBe(415);
    expect(create).not.toHaveBeenCalled();
  });

  it('answers 503 when admin login is not configured', async () => {
    const original = env.ADMIN_ENABLED;
    env.ADMIN_ENABLED = false;
    try {
      const res = await request(app).post('/api/admin/login').send(CREDENTIALS);
      expect(res.status).toBe(503);
      expect(res.body.error.code).toBe('ADMIN_NOT_CONFIGURED');
    } finally {
      env.ADMIN_ENABLED = original;
    }
  });
});

describe('protected admin endpoints', () => {
  it('return 401 without a session cookie (and do not touch the database)', async () => {
    const findUnique = vi.spyOn(prisma.adminSession, 'findUnique');
    const entryQueries = [vi.spyOn(prisma.entry, 'findMany'), vi.spyOn(prisma.entry, 'updateMany'), vi.spyOn(prisma.entry, 'groupBy')];

    for (const [method, path] of PROTECTED) {
      const res = await request(app)[method](path).send(method === 'patch' ? { status: 'approved' } : undefined);
      expect(res.status, `${method} ${path}`).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
      expect(res.headers['cache-control']).toBe('no-store');
    }
    expect(findUnique).not.toHaveBeenCalled();
    for (const spy of entryQueries) expect(spy).not.toHaveBeenCalled();
  });

  it('return 401 for unknown or expired sessions', async () => {
    const findUnique = vi.spyOn(prisma.adminSession, 'findUnique');
    const token = 'a'.repeat(43);

    findUnique.mockResolvedValueOnce(null);
    await request(app).get('/api/admin/stats').set('Cookie', `${SESSION_COOKIE}=${token}`).expect(401);

    findUnique.mockResolvedValueOnce({ username: 'test-admin', expiresAt: new Date(Date.now() - 1000) });
    await request(app).get('/api/admin/stats').set('Cookie', `${SESSION_COOKIE}=${token}`).expect(401);

    // Looked up by HMAC, never by the raw token.
    expect(findUnique.mock.calls[0][0].where).toEqual({ tokenHash: hashToken(token) });
  });

  it('let a valid session through', async () => {
    vi.spyOn(prisma.adminSession, 'findUnique').mockResolvedValue({ username: 'test-admin', expiresAt: new Date(Date.now() + 60_000) });
    vi.spyOn(prisma.entry, 'groupBy').mockResolvedValue([{ status: 'approved', _count: { _all: 2 } }]);
    const res = await request(app).get('/api/admin/stats').set('Cookie', `${SESSION_COOKIE}=${'b'.repeat(43)}`);
    expect(res.status).toBe(200);
    expect(res.body.stats).toEqual({ total: 2, approved: 2, rejected: 0, pending_review: 0, pending: 0 });
  });

  it('logout clears the cookie even without a valid session', async () => {
    const res = await request(app).post('/api/admin/logout');
    expect(res.status).toBe(204);
    expect(res.headers['set-cookie'][0]).toMatch(new RegExp(`^${SESSION_COOKIE}=;.*Expires=Thu, 01 Jan 1970`));
  });
});

describe('parseCookies', () => {
  it('parses, decodes and ignores malformed parts', () => {
    expect(parseCookies('a=1; b=hello%20world; junk; c=%E0%A4%A')).toEqual({ a: '1', b: 'hello world', c: '%E0%A4%A' });
    expect(parseCookies(undefined)).toEqual({});
    expect(parseCookies('x=1; x=2')).toEqual({ x: '1' });
  });
});

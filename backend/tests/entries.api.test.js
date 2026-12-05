// API tests with the database MOCKED (vi.spyOn on the Prisma client).
// They cover HTTP behaviour and error handling without needing PostgreSQL.
import { afterEach, describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { prismaConnectionError, prismaUniqueError, validEntry } from './helpers.js';

const app = createApp();
const created = { slug: 'ananya-pune-abc123', status: 'pending', createdAt: new Date('2026-12-05T10:00:00Z') };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/entries', () => {
  it('rejects invalid input with 400 and field messages, without touching the DB', async () => {
    const create = vi.spyOn(prisma.entry, 'create');
    const res = await request(app).post('/api/entries').send({ fullName: 'A', consent: false });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(res.body.error.details).sort()).toEqual(['city', 'consent', 'contact', 'fullName', 'story']);
    expect(create).not.toHaveBeenCalled();
  });

  it('creates a pending entry (201) with server-controlled fields', async () => {
    const create = vi.spyOn(prisma.entry, 'create').mockResolvedValue(created);
    const res = await request(app)
      .post('/api/entries')
      .send({ ...validEntry, status: 'approved', aiDecision: 'approve' });

    expect(res.status).toBe(201);
    expect(res.body.entry).toEqual({ ...created, createdAt: created.createdAt.toISOString() });

    const { data } = create.mock.calls[0][0];
    expect(data).toMatchObject({ contact: 'ananya@example.com', contactType: 'email', aiStatus: 'pending', aiDecision: null });
    expect(data).not.toHaveProperty('status'); // DB default "pending" is used
    expect(data.slug).toMatch(/^ananya-pune-[a-z0-9]{6}$/);
    expect(data.consentAt).toBeInstanceOf(Date);
  });

  it('returns 503 without leaking details when the database is unreachable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(prisma.entry, 'create').mockRejectedValue(prismaConnectionError());
    const res = await request(app).post('/api/entries').send(validEntry);

    expect(res.status).toBe(503);
    expect(res.body.error.code).toBe('DATABASE_UNAVAILABLE');
    expect(JSON.stringify(res.body)).not.toMatch(/localhost|5432|prisma/i);
  });

  it('returns a generic 500 for unexpected errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(prisma.entry, 'create').mockRejectedValue(new Error('secret internal detail'));
    const res = await request(app).post('/api/entries').send(validEntry);

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(res.body)).not.toContain('secret internal detail');
  });

  it('retries with a new slug when the slug already exists', async () => {
    const create = vi
      .spyOn(prisma.entry, 'create')
      .mockRejectedValueOnce(prismaUniqueError('slug'))
      .mockResolvedValueOnce(created);
    const res = await request(app).post('/api/entries').send(validEntry);

    expect(res.status).toBe(201);
    expect(create).toHaveBeenCalledTimes(2);
    const [first, second] = create.mock.calls.map(([args]) => args.data.slug);
    expect(first).not.toBe(second);
  });

  it('gives up with 409 after 3 slug conflicts in a row', async () => {
    const create = vi.spyOn(prisma.entry, 'create').mockRejectedValue(prismaUniqueError('slug'));
    const res = await request(app).post('/api/entries').send(validEntry);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
    expect(create).toHaveBeenCalledTimes(3);
  });

  it('does not retry unique errors on other fields', async () => {
    const create = vi.spyOn(prisma.entry, 'create').mockRejectedValue(prismaUniqueError('id'));
    const res = await request(app).post('/api/entries').send(validEntry);
    expect(res.status).toBe(409);
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('rejects malformed JSON and oversized bodies', async () => {
    const bad = await request(app).post('/api/entries').set('Content-Type', 'application/json').send('{bad');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('INVALID_JSON');

    const big = await request(app).post('/api/entries').send({ ...validEntry, story: 'a'.repeat(20_000) });
    expect(big.status).toBe(413);
  });

  it('rate-limits submissions per IP', async () => {
    vi.spyOn(prisma.entry, 'create').mockResolvedValue(created);
    const limited = createApp({ submissionRateLimit: 2 });
    await request(limited).post('/api/entries').send(validEntry).expect(201);
    await request(limited).post('/api/entries').send(validEntry).expect(201);
    const res = await request(limited).post('/api/entries').send(validEntry);
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
  });
});

describe('GET /api/entries/:slug', () => {
  it('returns only public fields of an approved entry', async () => {
    const findFirst = vi.spyOn(prisma.entry, 'findFirst').mockResolvedValue({
      slug: 'ananya-pune-abc123',
      fullName: 'Ananya Rao',
      city: 'Pune',
      story: validEntry.story,
      createdAt: new Date('2026-12-05T10:00:00Z'),
    });
    const res = await request(app).get('/api/entries/ananya-pune-abc123');

    expect(res.status).toBe(200);
    expect(res.body.entry).toEqual({
      slug: 'ananya-pune-abc123',
      displayName: 'Ananya R.',
      city: 'Pune',
      story: validEntry.story,
      createdAt: '2026-12-05T10:00:00.000Z',
    });
    expect(findFirst.mock.calls[0][0].where).toEqual({ slug: 'ananya-pune-abc123', status: 'approved' });
    expect(findFirst.mock.calls[0][0].select).not.toHaveProperty('contact');
  });

  it('returns 404 when the entry is missing or not approved', async () => {
    vi.spyOn(prisma.entry, 'findFirst').mockResolvedValue(null);
    const res = await request(app).get('/api/entries/ananya-pune-abc123');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 for an invalid slug without querying the DB', async () => {
    const findFirst = vi.spyOn(prisma.entry, 'findFirst');
    const res = await request(app).get('/api/entries/Not%20A%20Slug');
    expect(res.status).toBe(400);
    expect(findFirst).not.toHaveBeenCalled();
  });
});

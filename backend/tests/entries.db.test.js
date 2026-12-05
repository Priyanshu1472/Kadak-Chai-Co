// Integration tests against a REAL PostgreSQL test database (TEST_DATABASE_URL).
// Skipped automatically when no test database is configured.
import { afterAll, beforeEach, describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { validEntry } from './helpers.js';

const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);

// Lets one test force a slug collision; all other calls use the real generator.
const forcedSlugs = vi.hoisted(() => []);
vi.mock('../src/utils/slug.js', async (importOriginal) => {
  const original = await importOriginal();
  return { ...original, createEntrySlug: (...args) => forcedSlugs.shift() ?? original.createEntrySlug(...args) };
});

const { createApp } = await import('../src/app.js');
const { prisma } = await import('../src/lib/prisma.js');
const { isSlugConflict } = await import('../src/services/entryService.js');

describe.skipIf(!hasTestDb)('entries with a real database', () => {
  const app = createApp();

  beforeEach(async () => {
    forcedSlugs.length = 0;
    await prisma.entry.deleteMany();
  });

  afterAll(async () => {
    await prisma.entry.deleteMany();
    await prisma.$disconnect();
  });

  it('persists a submission as pending with normalised, server-controlled fields', async () => {
    const res = await request(app)
      .post('/api/entries')
      .send({ ...validEntry, contact: '+91 98765 43210', status: 'approved', aiScore: 100 });
    expect(res.status).toBe(201);

    const row = await prisma.entry.findUnique({ where: { slug: res.body.entry.slug } });
    expect(row).toMatchObject({
      fullName: 'Ananya Rao',
      city: 'Pune',
      contact: '+919876543210',
      contactType: 'phone',
      consent: true,
      status: 'pending',
      aiStatus: 'pending',
      aiDecision: null,
      aiScore: null,
    });
    expect(row.consentAt).toBeInstanceOf(Date);
    expect(row.updatedAt).toBeInstanceOf(Date);
  });

  it('enforces unique slugs in the database (and the error is detected as a slug conflict)', async () => {
    const data = { ...validEntry, contact: 'a@example.com', contactType: 'email', consentAt: new Date(), slug: 'dup-slug-aaaaaa' };
    await prisma.entry.create({ data });

    const error = await prisma.entry.create({ data }).catch((e) => e);
    expect(error.code).toBe('P2002');
    expect(isSlugConflict(error)).toBe(true);
  });

  it('retries on a real duplicate slug and saves the entry with a new one', async () => {
    const first = await request(app).post('/api/entries').send(validEntry);
    expect(first.status).toBe(201);

    // Next attempt is forced to reuse the existing slug, then a fresh one is generated.
    forcedSlugs.push(first.body.entry.slug);
    const second = await request(app).post('/api/entries').send(validEntry);

    expect(second.status).toBe(201);
    expect(second.body.entry.slug).not.toBe(first.body.entry.slug);
    expect(await prisma.entry.count()).toBe(2);
  });

  it('only exposes approved entries publicly, without private fields', async () => {
    const { body } = await request(app).post('/api/entries').send(validEntry);
    const slug = body.entry.slug;

    await request(app).get(`/api/entries/${slug}`).expect(404); // pending

    await prisma.entry.update({ where: { slug }, data: { status: 'approved' } });
    const approved = await request(app).get(`/api/entries/${slug}`).expect(200);
    expect(approved.body.entry).toMatchObject({ slug, displayName: 'Ananya R.', city: 'Pune', story: validEntry.story });
    // Exact key list: no contact, consent, status or AI fields can slip through.
    // (A regex like /ai/ would wrongly match words such as "chai" in the story.)
    expect(Object.keys(approved.body.entry).sort()).toEqual(['city', 'createdAt', 'displayName', 'slug', 'story']);
    expect(JSON.stringify(approved.body)).not.toContain('example.com');

    await prisma.entry.update({ where: { slug }, data: { status: 'rejected' } });
    await request(app).get(`/api/entries/${slug}`).expect(404); // rejected
  });

  it('enforces column limits in the database too', async () => {
    const error = await prisma.entry
      .create({ data: { ...validEntry, contact: 'a@example.com', contactType: 'email', consentAt: new Date(), slug: 'too-long-story', story: 'a'.repeat(301) } })
      .catch((e) => e);
    expect(error).toBeInstanceOf(Error);
    expect(await prisma.entry.count()).toBe(0);
  });
});

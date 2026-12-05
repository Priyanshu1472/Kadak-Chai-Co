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
const { createModerator } = await import('../src/services/moderationService.js');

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

  it('persists a submission with normalised fields and the (mock) AI result', async () => {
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
      // Set by the mock AI, not by the client's "status: approved"
      status: 'approved',
      aiStatus: 'completed',
      aiDecision: 'approve',
      aiModel: 'mock',
      aiScore: null, // client value ignored
    });
    expect(row.aiReason).toBeTruthy();
    expect(row.aiCaption).toBeTruthy();
    expect(row.aiReviewedAt).toBeInstanceOf(Date);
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
    expect(body.entry.status).toBe('approved'); // approved by the mock AI

    const approved = await request(app).get(`/api/entries/${slug}`).expect(200);
    expect(approved.body.entry).toMatchObject({ slug, displayName: 'Ananya R.', city: 'Pune', story: validEntry.story });
    // Exact key list: no contact, consent, status or private AI fields (reason, decision) can slip through.
    // (A regex like /ai/ would wrongly match words such as "chai" in the story.)
    expect(Object.keys(approved.body.entry).sort()).toEqual(['caption', 'category', 'city', 'createdAt', 'displayName', 'slug', 'story']);
    expect(JSON.stringify(approved.body)).not.toContain('example.com');

    for (const status of ['pending', 'pending_review', 'rejected']) {
      await prisma.entry.update({ where: { slug }, data: { status } });
      await request(app).get(`/api/entries/${slug}`).expect(404);
    }
  });

  it('saves a rejection and never shows the rejected story publicly', async () => {
    const res = await request(app)
      .post('/api/entries')
      .send({ ...validEntry, story: 'Great chai, visit https://example.com for cheap deals!' });
    expect(res.body.entry.status).toBe('rejected');

    const row = await prisma.entry.findUnique({ where: { slug: res.body.entry.slug } });
    expect(row).toMatchObject({ status: 'rejected', aiStatus: 'completed', aiDecision: 'reject', aiCaption: null });
    await request(app).get(`/api/entries/${row.slug}`).expect(404);
  });

  it('keeps the submission as pending_review when Groq fails or times out', async () => {
    const groq = (fetchImpl, timeoutMs = 1000) =>
      createApp({
        moderateStory: createModerator({ mockAi: false, apiKey: 'test-key', model: 'openai/gpt-oss-20b', timeoutMs, fetchImpl, logger: { warn: () => {} } }),
      });

    const failed = await request(groq(async () => new Response('{}', { status: 503 }))).post('/api/entries').send(validEntry);
    // Never answers: only the timeout ends the request.
    const hanging = (url, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
    const timedOut = await request(groq(hanging, 50)).post('/api/entries').send(validEntry);

    for (const res of [failed, timedOut]) {
      expect(res.status).toBe(201);
      expect(res.body.entry.status).toBe('pending_review');
      await request(app).get(`/api/entries/${res.body.entry.slug}`).expect(404);
    }
    const rows = await prisma.entry.findMany({ orderBy: { createdAt: 'asc' } });
    expect(rows.map((r) => [r.story, r.status, r.aiStatus])).toEqual([
      [validEntry.story, 'pending_review', 'failed'],
      [validEntry.story, 'pending_review', 'failed'],
    ]);
    expect(rows[0].aiReason).toContain('HTTP 503');
    expect(rows[1].aiReason).toContain('timeout');
  });

  it('stays compatible with entries saved before AI moderation existed', async () => {
    // Shape of a Phase 3 row: status pending, AI fields empty.
    const old = await prisma.entry.create({
      data: { ...validEntry, contact: 'a@example.com', contactType: 'email', consentAt: new Date(), slug: 'old-entry-aaaaaa' },
    });
    expect(old).toMatchObject({ status: 'pending', aiStatus: 'pending', aiCategory: null, aiCaption: null });
    await request(app).get('/api/entries/old-entry-aaaaaa').expect(404);

    await prisma.entry.update({ where: { id: old.id }, data: { status: 'approved' } });
    const res = await request(app).get('/api/entries/old-entry-aaaaaa').expect(200);
    expect(res.body.entry).toMatchObject({ category: null, caption: null });
  });

  it('lists ONLY approved stories on the public wall, without private data', async () => {
    const make = (slug, status, minute, extra = {}) =>
      prisma.entry.create({
        data: {
          ...validEntry,
          contact: `${slug}@example.com`,
          contactType: 'email',
          consentAt: new Date(),
          slug,
          status,
          createdAt: new Date(Date.UTC(2026, 11, 5, 10, minute)),
          ...extra,
        },
      });
    await make('wall-approved-old', 'approved', 1, { aiCaption: 'Old but gold', aiCategory: 'nostalgic' });
    await make('wall-approved-new', 'approved', 5);
    await make('wall-rejected', 'rejected', 6);
    await make('wall-pending-review', 'pending_review', 7);
    await make('wall-pending', 'pending', 8);
    await make('wall-phone', 'approved', 3, { contact: '+919876543210', contactType: 'phone' });

    const page1 = await request(app).get('/api/entries?pageSize=2').expect(200);
    expect(page1.body).toMatchObject({ total: 3, page: 1, pageSize: 2, hasMore: true });
    expect(page1.body.entries.map((e) => e.slug)).toEqual(['wall-approved-new', 'wall-phone']);

    const page2 = await request(app).get('/api/entries?pageSize=2&page=2').expect(200);
    expect(page2.body.entries.map((e) => e.slug)).toEqual(['wall-approved-old']);
    expect(page2.body.entries[0]).toMatchObject({ caption: 'Old but gold', category: 'nostalgic', displayName: 'Ananya R.' });
    expect(page2.body.hasMore).toBe(false);

    const all = JSON.stringify([page1.body, page2.body]);
    for (const hidden of ['wall-rejected', 'wall-pending-review', 'wall-pending', '@example.com', '+91', 'consent', 'aiReason', 'status']) {
      expect(all).not.toContain(hidden);
    }
    for (const entry of [...page1.body.entries, ...page2.body.entries]) {
      expect(Object.keys(entry).sort()).toEqual(['caption', 'category', 'city', 'createdAt', 'displayName', 'slug', 'story']);
    }
  });

  it('enforces column limits in the database too', async () => {
    const error = await prisma.entry
      .create({ data: { ...validEntry, contact: 'a@example.com', contactType: 'email', consentAt: new Date(), slug: 'too-long-story', story: 'a'.repeat(301) } })
      .catch((e) => e);
    expect(error).toBeInstanceOf(Error);
    expect(await prisma.entry.count()).toBe(0);
  });
});

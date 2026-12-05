// Admin dashboard + manual moderation against a REAL PostgreSQL test database.
// Skipped automatically when TEST_DATABASE_URL is not set.
import { afterAll, beforeEach, describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';
import { env } from '../src/config/env.js';
import { SESSION_COOKIE } from '../src/services/adminAuthService.js';

const hasTestDb = Boolean(process.env.TEST_DATABASE_URL);
const app = createApp();
const ORIGIN = new URL(env.CLIENT_URL).origin;

let counter = 0;
function seed(overrides = {}) {
  counter += 1;
  return prisma.entry.create({
    data: {
      slug: `seed-${counter}-${overrides.status ?? 'pending'}`.replace(/_/g, '-'),
      fullName: 'Ananya Rao',
      city: 'Pune',
      contact: `user${counter}@example.com`,
      contactType: 'email',
      story: 'A cutting chai at the tapri fixed my whole Monday.',
      consent: true,
      consentAt: new Date(),
      createdAt: new Date(Date.UTC(2026, 11, 1, 0, counter)),
      ...overrides,
    },
  });
}

async function login() {
  const res = await request(app)
    .post('/api/admin/login')
    .set('Origin', ORIGIN)
    .send({ username: env.ADMIN_USERNAME, password: env.ADMIN_PASSWORD })
    .expect(200);
  return res.headers['set-cookie'][0].split(';')[0];
}

describe.skipIf(!hasTestDb)('admin with a real database', () => {
  beforeEach(async () => {
    await prisma.entry.deleteMany();
    await prisma.adminSession.deleteMany();
  });

  afterAll(async () => {
    await prisma.entry.deleteMany();
    await prisma.adminSession.deleteMany();
    await prisma.$disconnect();
  });

  it('login creates a hashed server-side session; logout deletes it', async () => {
    const cookie = await login();
    const token = cookie.split('=')[1];

    const [row] = await prisma.adminSession.findMany();
    expect(row.username).toBe(env.ADMIN_USERNAME);
    expect(row.tokenHash).not.toBe(token);

    const session = await request(app).get('/api/admin/session').set('Cookie', cookie).expect(200);
    expect(session.body.admin.username).toBe(env.ADMIN_USERNAME);

    await request(app).post('/api/admin/logout').set('Origin', ORIGIN).set('Cookie', cookie).expect(204);
    expect(await prisma.adminSession.count()).toBe(0);
    await request(app).get('/api/admin/session').set('Cookie', cookie).expect(401); // old cookie is useless
  });

  it('rejects expired sessions and cleans them up at the next login', async () => {
    const cookie = await login();
    await prisma.adminSession.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    await request(app).get('/api/admin/stats').set('Cookie', cookie).expect(401);

    await login();
    expect(await prisma.adminSession.count()).toBe(1); // expired one removed
  });

  it('returns dashboard statistics and filtered, searchable, paginated submissions', async () => {
    await seed({ status: 'approved', aiStatus: 'completed', aiDecision: 'approve', aiCategory: 'funny', aiCaption: 'Chai saves Monday' });
    await seed({ status: 'approved', city: 'Mumbai' });
    await seed({ status: 'rejected', aiStatus: 'completed', aiDecision: 'reject' });
    await seed({ status: 'pending_review', aiStatus: 'failed' });
    await seed({ status: 'pending' });
    const cookie = await login();

    const stats = await request(app).get('/api/admin/stats').set('Cookie', cookie).expect(200);
    expect(stats.body.stats).toEqual({ total: 5, approved: 2, rejected: 1, pending_review: 1, pending: 1 });

    const all = await request(app).get('/api/admin/submissions').set('Cookie', cookie).expect(200);
    expect(all.body.total).toBe(5);
    expect(all.body.submissions[0].id).toBe('seed-5-pending'); // newest first
    expect(all.body.submissions[0]).not.toHaveProperty('contact'); // list never needs contact details

    for (const [status, count] of [['approved', 2], ['rejected', 1], ['pending_review', 1]]) {
      const res = await request(app).get(`/api/admin/submissions?status=${status}`).set('Cookie', cookie).expect(200);
      expect(res.body.total).toBe(count);
      expect(res.body.submissions.every((s) => s.status === status)).toBe(true);
    }

    const search = await request(app).get('/api/admin/submissions?q=mumBAI').set('Cookie', cookie).expect(200);
    expect(search.body.submissions.map((s) => s.city)).toEqual(['Mumbai']);

    const page2 = await request(app).get('/api/admin/submissions?pageSize=2&page=2').set('Cookie', cookie).expect(200);
    expect(page2.body).toMatchObject({ total: 5, page: 2, pageSize: 2 });
    expect(page2.body.submissions).toHaveLength(2);

    await request(app).get('/api/admin/submissions?status=deleted').set('Cookie', cookie).expect(400);
  });

  it('shows full details including the AI result', async () => {
    const entry = await seed({
      status: 'approved',
      aiStatus: 'completed',
      aiDecision: 'approve',
      aiReason: 'Warm and genuine.',
      aiCategory: 'wholesome',
      aiCaption: 'Shared chai, warm hearts',
      aiModel: 'openai/gpt-oss-20b',
    });
    const cookie = await login();
    const res = await request(app).get(`/api/admin/submissions/${entry.slug}`).set('Cookie', cookie).expect(200);
    expect(res.body.submission).toMatchObject({
      id: entry.slug,
      contact: entry.contact,
      aiDecision: 'approve',
      aiReason: 'Warm and genuine.',
      aiCategory: 'wholesome',
      aiCaption: 'Shared chai, warm hearts',
      aiModel: 'openai/gpt-oss-20b',
    });
    await request(app).get('/api/admin/submissions/does-not-exist').set('Cookie', cookie).expect(404);
  });

  it('lets an admin approve or reject only stories awaiting review', async () => {
    const review = await seed({ status: 'pending_review', aiStatus: 'failed' });
    const legacy = await seed({ status: 'pending' });
    const aiRejected = await seed({ status: 'rejected', aiStatus: 'completed', aiDecision: 'reject' });
    const cookie = await login();
    const decide = (slug, status) =>
      request(app).patch(`/api/admin/submissions/${slug}/status`).set('Origin', ORIGIN).set('Cookie', cookie).send({ status });

    // Not visible publicly while awaiting review
    await request(app).get(`/api/entries/${review.slug}`).expect(404);

    const approved = await decide(review.slug, 'approved');
    expect(approved.status).toBe(200);
    expect(approved.body.submission).toMatchObject({ status: 'approved', reviewedBy: env.ADMIN_USERNAME });
    expect(approved.body.submission.reviewedAt).toBeTruthy();

    // Now public, without private fields
    const pub = await request(app).get(`/api/entries/${review.slug}`).expect(200);
    expect(Object.keys(pub.body.entry).sort()).toEqual(['caption', 'category', 'city', 'createdAt', 'displayName', 'slug', 'story']);
    expect(JSON.stringify(pub.body)).not.toContain('@example.com');

    // Decided stories cannot be changed again
    const again = await decide(review.slug, 'rejected');
    expect(again.status).toBe(409);
    expect(again.body.error.code).toBe('ALREADY_DECIDED');
    await decide(aiRejected.slug, 'approved').expect(409);

    // Legacy "pending" entries can be decided too; rejected ones never become public
    await decide(legacy.slug, 'rejected').expect(200);
    await request(app).get(`/api/entries/${legacy.slug}`).expect(404);

    await decide('does-not-exist', 'approved').expect(404);
    await decide(review.slug, 'pending').expect(400);
    await decide(review.slug, 'pending_review').expect(400);

    // Cross-site PATCH is blocked even with a valid cookie
    await request(app)
      .patch(`/api/admin/submissions/${legacy.slug}/status`)
      .set('Origin', 'https://evil.example')
      .set('Cookie', cookie)
      .send({ status: 'approved' })
      .expect(403);
    expect((await prisma.entry.findUnique({ where: { slug: legacy.slug } })).status).toBe('rejected');
  });

  it('keeps AI moderation working for new submissions', async () => {
    const res = await request(app).post('/api/entries').send({
      fullName: 'Ravi Kumar',
      city: 'Delhi',
      contact: 'ravi@example.com',
      story: 'Chai with my best friend on the terrace every Sunday.',
      consent: true,
    });
    expect(res.body.entry.status).toBe('approved');
    const cookie = await login();
    const detail = await request(app).get(`/api/admin/submissions/${res.body.entry.slug}`).set('Cookie', cookie).expect(200);
    expect(detail.body.submission).toMatchObject({ aiStatus: 'completed', aiCategory: 'wholesome', aiModel: 'mock' });
  });

  it('rejects a tampered session token', async () => {
    const cookie = await login();
    const tampered = `${SESSION_COOKIE}=${cookie.split('=')[1].slice(0, -1)}x`;
    await request(app).get('/api/admin/stats').set('Cookie', tampered).expect(401);
  });
});

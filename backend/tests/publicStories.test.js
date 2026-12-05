// Public story wall API (GET /api/entries) with the database MOCKED.
import { afterEach, describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

const app = createApp();
const row = {
  slug: 'ananya-pune-abc123',
  fullName: 'Ananya Rao',
  city: 'Pune',
  story: 'A cutting chai fixed my whole Monday.',
  aiCategory: 'funny',
  aiCaption: 'Monday, fixed by chai',
  createdAt: new Date('2026-12-05T10:00:00Z'),
};

function mockList(rows, total) {
  const findMany = vi.spyOn(prisma.entry, 'findMany').mockResolvedValue(rows);
  vi.spyOn(prisma.entry, 'count').mockResolvedValue(total);
  vi.spyOn(prisma, '$transaction').mockImplementation((queries) => Promise.all(queries));
  return findMany;
}

afterEach(() => vi.restoreAllMocks());

describe('GET /api/entries (public story wall)', () => {
  it('asks the database ONLY for approved entries and only public columns', async () => {
    const findMany = mockList([row], 1);
    const res = await request(app).get('/api/entries');

    expect(res.status).toBe(200);
    const query = findMany.mock.calls[0][0];
    expect(query.where).toEqual({ status: 'approved' });
    expect(Object.keys(query.select).sort()).toEqual(['aiCaption', 'aiCategory', 'city', 'createdAt', 'fullName', 'slug', 'story']);
    expect(prisma.entry.count.mock.calls[0][0].where).toEqual({ status: 'approved' });
  });

  it('returns display names, caption and category, never private fields', async () => {
    mockList([row], 1);
    const res = await request(app).get('/api/entries');
    expect(res.body).toEqual({
      entries: [
        {
          slug: 'ananya-pune-abc123',
          displayName: 'Ananya R.',
          city: 'Pune',
          story: row.story,
          category: 'funny',
          caption: 'Monday, fixed by chai',
          createdAt: '2026-12-05T10:00:00.000Z',
        },
      ],
      total: 1,
      page: 1,
      pageSize: 6,
      hasMore: false,
    });
  });

  it('paginates newest first and reports whether more stories exist', async () => {
    const findMany = mockList([row], 13);
    const res = await request(app).get('/api/entries?page=2&pageSize=6');
    expect(findMany.mock.calls[0][0]).toMatchObject({ skip: 6, take: 6, orderBy: [{ createdAt: 'desc' }, { slug: 'asc' }] });
    expect(res.body).toMatchObject({ page: 2, pageSize: 6, total: 13, hasMore: true });

    mockList([row], 12);
    expect((await request(app).get('/api/entries?page=2&pageSize=6')).body.hasMore).toBe(false);
  });

  it('rejects invalid paging values', async () => {
    const findMany = vi.spyOn(prisma.entry, 'findMany');
    for (const query of ['page=0', 'pageSize=100', 'page=abc', 'pageSize=0']) {
      await request(app).get(`/api/entries?${query}`).expect(400);
    }
    expect(findMany).not.toHaveBeenCalled();
  });

  it('cannot be widened with extra query parameters', async () => {
    const findMany = mockList([], 0);
    await request(app).get('/api/entries?status=rejected&where=1').expect(200);
    expect(findMany.mock.calls[0][0].where).toEqual({ status: 'approved' });
  });
});

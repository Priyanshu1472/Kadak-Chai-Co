// In-memory fake of the PUBLIC story API (GET /api/entries, GET /api/entries/:slug).
// Like the real backend, it only ever returns approved stories with public fields.
import { vi } from 'vitest';

export function makeStory(n, overrides = {}) {
  return {
    slug: `story-${n}-abc${n}`,
    displayName: `Person${n} K.`,
    city: `City${n}`,
    story: `Story number ${n} about a lovely cup of chai.`,
    category: 'wholesome',
    caption: `Caption ${n}`,
    createdAt: '2026-12-05T10:00:00.000Z',
    ...overrides,
  };
}

/** `stories` = approved stories, newest first. `fail` = set of page numbers that answer 500. */
export function installFakeStoriesApi({ stories = [], fail = new Set(), delay = 0 } = {}) {
  const calls = [];
  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = new URL(input, 'http://localhost');
    calls.push(url.pathname + url.search);
    if (delay) await new Promise((r) => setTimeout(r, delay));
    const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

    if (url.pathname === '/api/entries') {
      const page = Number(url.searchParams.get('page') ?? 1);
      const pageSize = Number(url.searchParams.get('pageSize') ?? 6);
      if (fail.has(page)) return json(500, { error: { code: 'INTERNAL_ERROR', message: 'Something went wrong on our side.' } });
      const entries = stories.slice((page - 1) * pageSize, page * pageSize);
      return json(200, { entries, total: stories.length, page, pageSize, hasMore: page * pageSize < stories.length });
    }
    const slug = url.pathname.match(/^\/api\/entries\/([^/]+)$/)?.[1];
    const story = stories.find((s) => s.slug === slug);
    if (story) return json(200, { entry: story });
    return json(404, { error: { code: 'NOT_FOUND', message: 'Story not found.' } });
  });
  return { calls, fetchSpy };
}

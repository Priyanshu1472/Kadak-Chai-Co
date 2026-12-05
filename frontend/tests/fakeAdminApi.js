// A tiny in-memory stand-in for the /api/admin endpoints, installed by
// spying on fetch. It follows the backend's rules (auth, filters, which
// statuses can be decided) so the admin UI can be tested without a server.
import { vi } from 'vitest';

export const TEST_ADMIN = { username: 'test-admin', password: 'test-password-123' };

let counter = 0;
export function makeSubmission(overrides = {}) {
  counter += 1;
  return {
    id: `story-${counter}`,
    fullName: 'Ananya Rao',
    city: 'Pune',
    story: 'A cutting chai at the tapri fixed my whole Monday.',
    status: 'approved',
    aiStatus: 'completed',
    aiDecision: 'approve',
    aiCategory: 'funny',
    submittedAt: new Date(Date.UTC(2026, 11, 1, 0, 60 - counter)).toISOString(),
    contact: 'ananya@example.com',
    contactType: 'email',
    consent: true,
    consentAt: '2026-12-01T00:00:00.000Z',
    aiReason: 'A warm, genuine chai moment.',
    aiCaption: 'Monday, fixed by chai',
    aiModel: 'openai/gpt-oss-20b',
    reviewedBy: null,
    reviewedAt: null,
    ...overrides,
  };
}

const json = (status, body) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
  });
const unauthorized = () => json(401, { error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' } });

export function installFakeAdminApi({ loggedIn = false, submissions = [] } = {}) {
  const state = { loggedIn, submissions: submissions.map((s) => ({ ...s })), calls: [] };

  const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, options = {}) => {
    const url = new URL(input, 'http://localhost');
    const method = options.method ?? 'GET';
    const body = options.body ? JSON.parse(options.body) : undefined;
    state.calls.push({ method, path: url.pathname, query: Object.fromEntries(url.searchParams), body, options });
    const path = url.pathname.replace(/^\/api\/admin/, '');

    if (method === 'POST' && path === '/login') {
      if (body.username === TEST_ADMIN.username && body.password === TEST_ADMIN.password) {
        state.loggedIn = true;
        return json(200, { admin: { username: TEST_ADMIN.username } });
      }
      return json(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid username or password.' } });
    }
    if (method === 'POST' && path === '/logout') {
      state.loggedIn = false;
      return json(204);
    }
    if (!state.loggedIn) return unauthorized();

    if (path === '/session') return json(200, { admin: { username: TEST_ADMIN.username } });

    if (path === '/stats') {
      const stats = { total: state.submissions.length, approved: 0, rejected: 0, pending_review: 0, pending: 0 };
      for (const s of state.submissions) stats[s.status] += 1;
      return json(200, { stats });
    }

    if (path === '/submissions') {
      const { status = 'all', q = '', page = '1', pageSize = '25' } = Object.fromEntries(url.searchParams);
      const term = q.toLowerCase();
      const matches = state.submissions.filter(
        (s) =>
          (status === 'all' || s.status === status) &&
          (!term || [s.fullName, s.city, s.story, s.id].some((field) => field.toLowerCase().includes(term)))
      );
      const size = Number(pageSize);
      const start = (Number(page) - 1) * size;
      const list = matches.slice(start, start + size).map(({ contact, contactType, aiReason, aiCaption, ...rest }) => rest);
      return json(200, { submissions: list, total: matches.length, page: Number(page), pageSize: size });
    }

    const detail = path.match(/^\/submissions\/([^/]+)(\/status)?$/);
    if (detail) {
      const item = state.submissions.find((s) => s.id === decodeURIComponent(detail[1]));
      if (!item) return json(404, { error: { code: 'NOT_FOUND', message: 'Submission not found.' } });
      if (!detail[2]) return json(200, { submission: item });
      if (!['pending_review', 'pending'].includes(item.status)) {
        return json(409, { error: { code: 'ALREADY_DECIDED', message: `This story is already ${item.status}.` } });
      }
      Object.assign(item, { status: body.status, reviewedBy: TEST_ADMIN.username, reviewedAt: '2026-12-05T12:00:00.000Z' });
      return json(200, { submission: item });
    }
    return json(404, { error: { code: 'NOT_FOUND', message: 'Not found' } });
  });

  return { state, fetchSpy, expireSession: () => (state.loggedIn = false) };
}

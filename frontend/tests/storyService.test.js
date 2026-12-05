import { afterEach, describe, it, expect, vi } from 'vitest';
import { getStories, getStory, submitStory } from '../src/services/storyService.js';
import { ApiError } from '../src/services/apiClient.js';

const form = { fullName: 'Ananya Rao', city: 'Pune', contact: 'a@example.com', story: 'A cutting chai fixed my Monday.', consent: true };

function mockFetch(status, body) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
  );
}

afterEach(() => vi.restoreAllMocks());

describe('storyService.submitStory', () => {
  it('POSTs the form to /api/entries and returns the slug as reference id', async () => {
    const fetchSpy = mockFetch(201, { entry: { slug: 'ananya-pune-abc123', status: 'pending' } });
    await expect(submitStory({ ...form, extra: 'ignored' })).resolves.toEqual({ id: 'ananya-pune-abc123', status: 'pending' });

    const [url, options] = fetchSpy.mock.calls[0];
    expect(url).toBe('/api/entries');
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual(form); // only known fields are sent
  });

  it('throws the first field message for validation errors', async () => {
    mockFetch(400, { error: { code: 'VALIDATION_ERROR', message: 'Please check the highlighted fields.', details: { contact: 'Enter a valid email or 10-digit mobile number.' } } });
    const error = await submitStory(form).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.message).toBe('Enter a valid email or 10-digit mobile number.');
    expect(error.status).toBe(400);
  });

  it('uses the server message for other errors (e.g. rate limit)', async () => {
    mockFetch(429, { error: { code: 'RATE_LIMITED', message: 'Too many submissions. Please try again in a few minutes.' } });
    await expect(submitStory(form)).rejects.toThrow('Too many submissions');
  });

  it('shows a friendly message when the server cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(submitStory(form)).rejects.toThrow('could not reach the server');
  });

  it('explains when the API is not answering (5xx without our JSON body)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('<html>Bad gateway</html>', { status: 502 }));
    await expect(submitStory(form)).rejects.toThrow('server is not responding');

    // Vite dev proxy with the backend stopped: empty 500
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    await expect(submitStory(form)).rejects.toThrow('server is not responding');
  });

  it('keeps the API message for real 5xx errors from our backend (e.g. 503 database down)', async () => {
    mockFetch(503, { error: { code: 'DATABASE_UNAVAILABLE', message: 'The service is temporarily unavailable. Please try again shortly.' } });
    await expect(submitStory(form)).rejects.toThrow('temporarily unavailable');
  });

  it('falls back to a generic message for non-JSON 4xx responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Not found', { status: 404 }));
    await expect(submitStory(form)).rejects.toThrow('Something went wrong');
  });
});

describe('storyService.submitStory: status from the API', () => {
  it.each(['approved', 'rejected', 'pending_review', 'pending'])('passes through %s', async (status) => {
    mockFetch(201, { entry: { slug: 'ananya-pune-abc123', status } });
    expect((await submitStory(form)).status).toBe(status);
  });

  it.each([
    ['missing entry', {}],
    ['missing status', { entry: { slug: 'ananya-pune-abc123' } }],
    ['unexpected status', { entry: { slug: 'ananya-pune-abc123', status: 'APPROVED' } }],
    ['non-JSON-object body', null],
  ])('turns a %s into "unknown" (never approved)', async (_, body) => {
    mockFetch(201, body);
    const result = await submitStory(form);
    expect(result.status).toBe('unknown');
  });

  it('drops a malformed reference', async () => {
    mockFetch(201, { entry: { slug: '../admin', status: 'approved' } });
    expect(await submitStory(form)).toEqual({ id: null, status: 'approved' });
  });
});

describe('storyService.getStories / getStory', () => {
  it('requests a page and returns stories and hasMore', async () => {
    const fetchSpy = mockFetch(200, { entries: [{ slug: 'a-b-c1', story: 'x' }], total: 7, page: 2, pageSize: 6, hasMore: false });
    await expect(getStories({ page: 2 })).resolves.toEqual({ stories: [{ slug: 'a-b-c1', story: 'x' }], hasMore: false, total: 7 });
    expect(fetchSpy.mock.calls[0][0]).toBe('/api/entries?page=2&pageSize=6');
  });

  it('throws a friendly error for an unexpected answer', async () => {
    mockFetch(200, { stories: 'nope' });
    await expect(getStories()).rejects.toThrow('We could not load the stories right now');
  });

  it('getStory refuses invalid slugs without calling the API', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    await expect(getStory('../admin')).rejects.toMatchObject({ status: 404 });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('getStory passes a 404 through', async () => {
    mockFetch(404, { error: { code: 'NOT_FOUND', message: 'Story not found.' } });
    await expect(getStory('ananya-pune-abc123')).rejects.toMatchObject({ status: 404 });
  });
});

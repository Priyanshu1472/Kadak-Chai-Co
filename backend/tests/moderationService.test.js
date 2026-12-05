// Unit tests for AI moderation. The Groq API is NEVER called: fetch is faked.
import { afterEach, describe, it, expect, vi } from 'vitest';
import {
  GROQ_CHAT_URL,
  MAX_CAPTION_WORDS,
  createModerator,
  mockModerate,
  parseAiContent,
} from '../src/services/moderationService.js';
import { env } from '../src/config/env.js';

const STORY = 'My nani used to make adrak chai every evening after school.';
const FAKE_KEY = 'gsk_test_fake_key_1234567890';

/** A Groq chat-completions response whose message content is `content`. */
function groqResponse(content, status = 200) {
  const body = { choices: [{ message: { role: 'assistant', content: typeof content === 'string' ? content : JSON.stringify(content) } }] };
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function groqModerator(fetchImpl, overrides = {}) {
  const logger = { warn: vi.fn() };
  const moderate = createModerator({
    mockAi: false,
    apiKey: FAKE_KEY,
    model: 'openai/gpt-oss-20b',
    timeoutMs: 1000,
    fetchImpl,
    logger,
    ...overrides,
  });
  return { moderate, logger };
}

const approved = { decision: 'approved', reason: 'A warm, genuine chai memory.', category: 'nostalgic', caption: 'Nani’s evening chai, still the best' };

afterEach(() => vi.restoreAllMocks());

describe('test configuration', () => {
  it('runs tests in MOCK_AI mode without the real API key', () => {
    expect(env.MOCK_AI).toBe(true);
    expect(env.GROQ_API_KEY).toBeUndefined();
  });
});

describe('Groq moderation: valid answers', () => {
  it('approves: saves decision, reason, category and caption', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(groqResponse(approved));
    const { moderate } = groqModerator(fetchImpl);

    const fields = await moderate(STORY);
    expect(fields).toMatchObject({
      status: 'approved',
      aiStatus: 'completed',
      aiDecision: 'approve',
      aiReason: approved.reason,
      aiCategory: 'nostalgic',
      aiCaption: approved.caption,
      aiModel: 'openai/gpt-oss-20b',
    });
    expect(fields.aiReviewedAt).toBeInstanceOf(Date);
  });

  it('sends a safe, structured request to Groq', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(groqResponse(approved));
    await groqModerator(fetchImpl).moderate(STORY);

    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe(GROQ_CHAT_URL);
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe(`Bearer ${FAKE_KEY}`);
    expect(options.signal).toBeInstanceOf(AbortSignal);

    const body = JSON.parse(options.body);
    expect(body.model).toBe('openai/gpt-oss-20b');
    expect(body.response_format.type).toBe('json_schema');
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(body.messages[0].role).toBe('system');
    // The story is passed as a JSON string, separate from the instructions.
    expect(body.messages[1].content).toContain(JSON.stringify(STORY));
  });

  it('uses plain JSON mode for models without JSON-schema support', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(groqResponse(approved));
    await groqModerator(fetchImpl, { model: 'llama-3.3-70b-versatile' }).moderate(STORY);
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body).not.toHaveProperty('reasoning_effort');
  });

  it('rejects: status rejected and no caption stored', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(groqResponse({ decision: 'rejected', reason: 'Contains a phone number.', category: 'other', caption: '' }));
    const fields = await groqModerator(fetchImpl).moderate(STORY);
    expect(fields).toMatchObject({ status: 'rejected', aiStatus: 'completed', aiDecision: 'reject', aiCaption: null, aiCategory: 'other' });
  });

  it('drops unexpected extra fields from the AI answer', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(groqResponse({ ...approved, status: 'approved', score: 100 }));
    const fields = await groqModerator(fetchImpl).moderate(STORY);
    expect(fields.status).toBe('approved');
    expect(fields).not.toHaveProperty('score');
  });
});

describe('Groq moderation: invalid answers go to pending_review', () => {
  const thirteenWords = Array.from({ length: MAX_CAPTION_WORDS + 1 }, (_, i) => `word${i}`).join(' ');
  const invalidContents = {
    'not JSON': 'Sure! I approve this story.',
    'unknown decision': { ...approved, decision: 'maybe' },
    'unknown category': { ...approved, category: 'romantic' },
    'caption over 12 words': { ...approved, caption: thirteenWords },
    'approved without caption': { ...approved, caption: '' },
    'missing reason': { decision: 'approved', category: 'funny', caption: 'Chai time' },
    'empty reason': { ...approved, reason: '   ' },
    'JSON array': [approved],
  };

  for (const [name, content] of Object.entries(invalidContents)) {
    it(`handles: ${name}`, async () => {
      const { moderate, logger } = groqModerator(vi.fn().mockResolvedValue(groqResponse(content)));
      const fields = await moderate(STORY);
      expect(fields).toMatchObject({ status: 'pending_review', aiStatus: 'failed', aiDecision: null, aiCategory: null, aiCaption: null });
      expect(fields.aiReason).toContain('invalid_response');
      expect(logger.warn).toHaveBeenCalledOnce();
    });
  }

  it('handles a response without choices, or a body that is not JSON', async () => {
    const noChoices = groqModerator(vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: 'x' }), { status: 200 })));
    const htmlBody = groqModerator(vi.fn().mockResolvedValue(new Response('<html>oops</html>', { status: 200 })));
    for (const { moderate } of [noChoices, htmlBody]) {
      expect(await moderate(STORY)).toMatchObject({ status: 'pending_review', aiStatus: 'failed' });
    }
  });

  it('parseAiContent explains what was wrong without echoing the content', () => {
    const error = (() => {
      try {
        parseAiContent({ choices: [{ message: { content: JSON.stringify({ ...approved, category: 'secret-value' }) } }] });
      } catch (e) {
        return e;
      }
    })();
    expect(error.kind).toBe('invalid_response');
    expect(error.issues.join()).toContain('category');
    expect(error.issues.join()).not.toContain('secret-value');
  });
});

describe('Groq moderation: API failures and timeouts go to pending_review', () => {
  for (const status of [400, 401, 429, 500, 503]) {
    it(`handles HTTP ${status}`, async () => {
      const { moderate } = groqModerator(vi.fn().mockResolvedValue(new Response('{"error":{}}', { status })));
      const fields = await moderate(STORY);
      expect(fields).toMatchObject({ status: 'pending_review', aiStatus: 'failed' });
      expect(fields.aiReason).toContain(`HTTP ${status}`);
    });
  }

  it('handles network errors', async () => {
    const { moderate } = groqModerator(vi.fn().mockRejectedValue(new TypeError('fetch failed')));
    const fields = await moderate(STORY);
    expect(fields.status).toBe('pending_review');
    expect(fields.aiReason).toContain('network');
  });

  it('gives up after the timeout', async () => {
    // A fetch that never answers; only the abort signal ends it.
    const hanging = vi.fn((url, { signal }) => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))));
    const { moderate } = groqModerator(hanging, { timeoutMs: 50 });

    const started = Date.now();
    const fields = await moderate(STORY);
    expect(Date.now() - started).toBeLessThan(1000);
    expect(fields).toMatchObject({ status: 'pending_review', aiStatus: 'failed' });
    expect(fields.aiReason).toContain('timeout');
  });

  it('handles a timeout while reading the response body', async () => {
    const slowBody = vi.fn(async (url, { signal }) => ({
      ok: true,
      status: 200,
      json: () => new Promise((resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason))),
    }));
    const fields = await groqModerator(slowBody, { timeoutMs: 50 }).moderate(STORY);
    expect(fields.aiReason).toContain('timeout');
  });

  it('handles a missing API key and unexpected exceptions without throwing', async () => {
    const fetchImpl = vi.fn();
    const noKey = await groqModerator(fetchImpl, { apiKey: undefined }).moderate(STORY);
    expect(noKey.aiReason).toContain('missing_api_key');
    expect(fetchImpl).not.toHaveBeenCalled();

    const throwsSync = groqModerator(() => {
      throw new Error('boom');
    });
    await expect(throwsSync.moderate(STORY)).resolves.toMatchObject({ status: 'pending_review' });
  });

  it('never puts the API key or the story into logs or saved reasons', async () => {
    const { moderate, logger } = groqModerator(vi.fn().mockResolvedValue(new Response('{}', { status: 401 })));
    const fields = await moderate(STORY);
    const logged = logger.warn.mock.calls.flat().join(' ');
    for (const text of [logged, fields.aiReason]) {
      expect(text).not.toContain(FAKE_KEY);
      expect(text).not.toContain(STORY);
    }
  });
});

describe('mock mode (MOCK_AI=true)', () => {
  it('never calls the network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const moderate = createModerator({ mockAi: true, model: 'unused', timeoutMs: 1000 });
    const fields = await moderate(STORY);
    expect(fields).toMatchObject({ status: 'approved', aiStatus: 'completed', aiModel: 'mock', aiCategory: 'nostalgic' });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('approves normal stories with a category and a short caption', () => {
    expect(mockModerate('We could not stop laughing when the chai spilled.')).toMatchObject({ decision: 'approved', category: 'funny' });
    expect(mockModerate('Chai with my best friend on the terrace.')).toMatchObject({ category: 'wholesome' });
    expect(mockModerate('A quiet cup of chai before the meeting.')).toMatchObject({ category: 'other' });
    for (const story of ['laughing', 'school', 'family', 'other']) {
      expect(mockModerate(story).caption.split(/\s+/).length).toBeLessThanOrEqual(MAX_CAPTION_WORDS);
    }
  });

  it('rejects links, contact details and blocked words', () => {
    for (const story of [
      'Best chai! See www.example.com',
      'Call me for chai: 98765 43210',
      'Mail me at chai@example.com',
      'I hate everyone at this tea stall',
    ]) {
      expect(mockModerate(story)).toMatchObject({ decision: 'rejected', caption: '' });
    }
  });
});

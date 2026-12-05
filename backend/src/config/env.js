// Loads and validates environment variables once, at startup.
// If a required value is missing or invalid, the app stops with a clear message
// instead of failing later in a confusing way.
import 'dotenv/config';
import { z } from 'zod';

// Empty or missing -> undefined; otherwise validated with `schema`.
const optionalSecret = (schema) =>
  z.preprocess((value) => (typeof value === 'string' && value.trim() !== '' ? value : undefined), schema.optional());

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.url().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required. Copy backend/.env.example to backend/.env and fill it in.')
    .refine((value) => /^postgres(ql)?:\/\//.test(value), 'DATABASE_URL must start with postgresql://'),
  // Number of reverse proxies in front of the API (0 = none, e.g. local development).
  // Behind a proxy, set it (usually 1) so rate limits use the visitor's IP, not the proxy's.
  TRUST_PROXY: z.coerce.number().int().min(0).max(5).default(0),
  // Max story submissions per IP address per 15 minutes.
  SUBMISSION_RATE_LIMIT: z.coerce.number().int().positive().default(10),

  // --- AI moderation ---
  // MOCK_AI=true: use the local mock moderator (no network, no API key needed).
  MOCK_AI: z.stringbool().default(false),
  // Groq API key. Server-side only; required when MOCK_AI is false.
  GROQ_API_KEY: z
    .string()
    .trim()
    .optional()
    .transform((value) => value || undefined),
  GROQ_MODEL: z.string().trim().min(1).default('openai/gpt-oss-20b'),
  // Give up on Groq after this many milliseconds (the entry then goes to pending_review).
  GROQ_TIMEOUT_MS: z.coerce.number().int().min(1000).max(60000).default(10000),

  // --- Admin login (all three, or none = admin login disabled) ---
  ADMIN_USERNAME: optionalSecret(z.string().min(3, 'ADMIN_USERNAME must be at least 3 characters.').max(60)),
  ADMIN_PASSWORD: optionalSecret(z.string().min(12, 'ADMIN_PASSWORD must be at least 12 characters.').max(200)),
  // Used to HMAC session tokens before they are stored. Generate with:
  // node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
  SESSION_SECRET: optionalSecret(z.string().min(32, 'SESSION_SECRET must be at least 32 characters.')),
  // Secure cookies are only sent over HTTPS (browsers also allow http://localhost).
  COOKIE_SECURE: z.stringbool().default(true),
  SESSION_TTL_HOURS: z.coerce.number().int().min(1).max(72).default(8),
}).superRefine((value, ctx) => {
  const adminKeys = ['ADMIN_USERNAME', 'ADMIN_PASSWORD', 'SESSION_SECRET'];
  const setKeys = adminKeys.filter((key) => value[key]);
  if (setKeys.length > 0 && setKeys.length < adminKeys.length) {
    for (const key of adminKeys.filter((k) => !value[k])) {
      ctx.addIssue({ code: 'custom', path: [key], message: `${key} is required when any admin setting is set.` });
    }
  }
  if (value.NODE_ENV === 'production' && setKeys.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['ADMIN_USERNAME'], message: 'Admin settings are required in production.' });
  }
  for (const key of ['ADMIN_PASSWORD', 'SESSION_SECRET']) {
    // Refuse the placeholders from .env.example.
    if (value[key] && /change[-_ ]?me|your[-_ ]/i.test(value[key])) {
      ctx.addIssue({ code: 'custom', path: [key], message: `${key} still contains a placeholder value.` });
    }
  }
  if (value.ADMIN_PASSWORD && value.ADMIN_PASSWORD === value.ADMIN_USERNAME) {
    ctx.addIssue({ code: 'custom', path: ['ADMIN_PASSWORD'], message: 'ADMIN_PASSWORD must differ from ADMIN_USERNAME.' });
  }
  if (!value.MOCK_AI && !value.GROQ_API_KEY) {
    ctx.addIssue({
      code: 'custom',
      path: ['GROQ_API_KEY'],
      message: 'GROQ_API_KEY is required unless MOCK_AI=true.',
    });
  }
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Only field names and messages are printed, never the values.
  console.error('Invalid environment variables:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = {
  ...parsed.data,
  ADMIN_ENABLED: Boolean(parsed.data.ADMIN_USERNAME && parsed.data.ADMIN_PASSWORD && parsed.data.SESSION_SECRET),
};

if (!env.ADMIN_ENABLED && env.NODE_ENV !== 'test') {
  console.warn('[config] Admin login is disabled: set ADMIN_USERNAME, ADMIN_PASSWORD and SESSION_SECRET in backend/.env.');
}

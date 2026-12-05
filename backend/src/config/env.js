// Loads and validates environment variables once, at startup.
// If a required value is missing or invalid, the app stops with a clear message
// instead of failing later in a confusing way.
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.url().default('http://localhost:5173'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required. Copy backend/.env.example to backend/.env and fill it in.')
    .refine((value) => /^postgres(ql)?:\/\//.test(value), 'DATABASE_URL must start with postgresql://'),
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
}).superRefine((value, ctx) => {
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

export const env = parsed.data;

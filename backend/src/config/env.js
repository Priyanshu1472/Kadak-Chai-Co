// Loads and validates environment variables once, at startup.
// If a required value is missing or invalid, the app stops with a clear message
// instead of failing later in a confusing way.
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  // Optional for now: no database models exist yet.
  DATABASE_URL: z.string().optional(),
  // Optional until the AI phase.
  GROQ_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;

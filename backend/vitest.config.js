import 'dotenv/config';
import { defineConfig } from 'vitest/config';

// Tests NEVER use the development database:
// - DB integration tests use TEST_DATABASE_URL (a separate database).
// - If it is not set, a dummy URL is used and the DB tests are skipped.
// `||` (not `??`) so an empty "TEST_DATABASE_URL=" line also counts as "not set".
const testDatabaseUrl = process.env.TEST_DATABASE_URL || undefined;

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    globalSetup: './tests/globalSetup.js',
    // DB tests share one database, so run test files one at a time.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDatabaseUrl ?? 'postgresql://unused:unused@localhost:5432/unused_test',
      SUBMISSION_RATE_LIMIT: '1000',
      // Tests NEVER call the real Groq API: mock moderator, and the real key from .env is blanked.
      MOCK_AI: 'true',
      GROQ_API_KEY: '',
      // Fake admin settings, used ONLY by the automated tests (not real credentials).
      ADMIN_USERNAME: 'test-admin',
      ADMIN_PASSWORD: 'test-password-for-vitest',
      SESSION_SECRET: 'test-session-secret-for-vitest-only-0123456789',
      COOKIE_SECURE: 'true',
    },
  },
});

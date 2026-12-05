// Builds the Express app. Kept separate from server.js so tests can import
// the app without starting a real network listener.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { createRoutes } from './routes/index.js';
import { createSubmissionLimiter } from './middlewares/rateLimiter.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';

/**
 * @param {{ submissionRateLimit?: number }} [options] - lets tests use a different rate limit
 */
export function createApp({ submissionRateLimit = env.SUBMISSION_RATE_LIMIT } = {}) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL }));
  app.use(express.json({ limit: '10kb' })); // stories are tiny; reject large bodies

  app.use('/api', createRoutes({ submissionLimiter: createSubmissionLimiter(submissionRateLimit) }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();

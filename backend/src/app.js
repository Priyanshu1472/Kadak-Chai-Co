// Builds the Express app. Kept separate from server.js so tests can import
// the app without starting a real network listener.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { createRoutes } from './routes/index.js';
import { createLoginLimiter, createSubmissionLimiter } from './middlewares/rateLimiter.js';
import { errorHandler, notFound } from './middlewares/errorHandler.js';
import { moderateStory as defaultModerator } from './services/moderationService.js';

/**
 * @param {object} [options] - lets tests change behaviour
 * @param {number} [options.submissionRateLimit] - max submissions per IP per 15 minutes
 * @param {(story: string) => Promise<object>} [options.moderateStory] - AI moderator
 * @param {number} [options.loginRateLimit] - max FAILED admin logins per IP per 15 minutes
 */
export function createApp({
  submissionRateLimit = env.SUBMISSION_RATE_LIMIT,
  moderateStory = defaultModerator,
  loginRateLimit = 10,
} = {}) {
  const app = express();
  app.locals.moderateStory = moderateStory;

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_URL }));
  app.use(express.json({ limit: '10kb' })); // stories are tiny; reject large bodies

  app.use(
    '/api',
    createRoutes({
      submissionLimiter: createSubmissionLimiter(submissionRateLimit),
      loginLimiter: createLoginLimiter(loginRateLimit),
    })
  );

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export default createApp();

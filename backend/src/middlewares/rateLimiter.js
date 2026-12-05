import { rateLimit } from 'express-rate-limit';

// Limits story submissions per IP address to reduce spam.
export function createSubmissionLimiter(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many submissions. Please try again in a few minutes.' },
      });
    },
  });
}

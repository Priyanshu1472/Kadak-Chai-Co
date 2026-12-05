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

// Slows down password guessing: only FAILED login attempts are counted.
export function createLoginLimiter(limit) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    skipSuccessfulRequests: true,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).json({
        error: { code: 'RATE_LIMITED', message: 'Too many sign-in attempts. Please try again in 15 minutes.' },
      });
    },
  });
}

// Middleware for /api/admin routes.
import { env } from '../config/env.js';
import { SESSION_COOKIE, findSession } from '../services/adminAuthService.js';
import { parseCookies } from '../utils/cookies.js';
import { AppError } from '../utils/AppError.js';

/** Reads the session token from the cookie. */
export function getSessionToken(req) {
  return parseCookies(req.headers.cookie)[SESSION_COOKIE];
}

/** Admin responses contain private data: never cache them. */
export function noStore(req, res, next) {
  res.set('Cache-Control', 'no-store');
  next();
}

/**
 * Extra CSRF protection on top of SameSite=Strict cookies:
 * state-changing requests must come from the frontend origin (CLIENT_URL)
 * and send JSON.
 */
export function requireSameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.get('origin');
  if (origin && origin !== new URL(env.CLIENT_URL).origin) {
    throw new AppError(403, 'Request blocked.', { code: 'FORBIDDEN' });
  }
  const hasBody = Number(req.get('content-length') ?? 0) > 0 || req.get('transfer-encoding') !== undefined;
  if (hasBody && !req.is('application/json')) {
    throw new AppError(415, 'Send the request body as JSON.', { code: 'UNSUPPORTED_MEDIA_TYPE' });
  }
  next();
}

/** Lets the request through only with a valid admin session. Sets req.admin. */
export async function requireAdmin(req, res, next) {
  const session = await findSession(getSessionToken(req));
  if (!session) {
    throw new AppError(401, 'Please sign in to continue.', { code: 'UNAUTHORIZED' });
  }
  req.admin = session;
  next();
}

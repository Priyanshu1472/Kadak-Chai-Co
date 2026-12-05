// Request handlers for /api/admin. Validation and auth run before these (see routes).
import { env } from '../config/env.js';
import {
  SESSION_COOKIE,
  createSession,
  deleteSession,
  sessionCookieOptions,
  verifyCredentials,
} from '../services/adminAuthService.js';
import { decideEntry, getEntry, getStats, listEntries } from '../services/adminEntryService.js';
import { getSessionToken } from '../middlewares/adminAuth.js';
import { AppError } from '../utils/AppError.js';

export async function login(req, res) {
  if (!env.ADMIN_ENABLED) {
    throw new AppError(503, 'Admin login is not configured on the server.', { code: 'ADMIN_NOT_CONFIGURED' });
  }
  const { username, password } = req.validated.body;
  if (!verifyCredentials(username, password)) {
    // Same message for a wrong username or a wrong password.
    throw new AppError(401, 'Invalid username or password.', { code: 'INVALID_CREDENTIALS' });
  }

  // A new random token on every login (prevents session fixation).
  const { token, expiresAt } = await createSession(env.ADMIN_USERNAME);
  res.cookie(SESSION_COOKIE, token, sessionCookieOptions(expiresAt));
  res.json({ admin: { username: env.ADMIN_USERNAME, expiresAt } });
}

export async function logout(req, res) {
  await deleteSession(getSessionToken(req));
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions());
  res.status(204).end();
}

export function currentSession(req, res) {
  res.json({ admin: req.admin });
}

export async function listSubmissions(req, res) {
  res.json(await listEntries(req.validated.query));
}

export async function showSubmission(req, res) {
  res.json({ submission: await getEntry(req.validated.params.slug) });
}

export async function updateSubmissionStatus(req, res) {
  const submission = await decideEntry(req.validated.params.slug, req.validated.body.status, req.admin.username);
  res.json({ submission });
}

export async function showStats(req, res) {
  res.json({ stats: await getStats() });
}

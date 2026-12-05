// Admin authentication: credential check and server-side sessions.
//
// - Credentials come ONLY from environment variables (ADMIN_USERNAME / ADMIN_PASSWORD).
// - A session is a random 256-bit token. The browser keeps it in an HTTP-only
//   cookie; the database keeps only HMAC-SHA256(SESSION_SECRET, token).
//   Changing SESSION_SECRET therefore logs everybody out.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

export const SESSION_COOKIE = 'kc_admin_session';
export const SESSION_COOKIE_PATH = '/api/admin';

/** Compares two strings in constant time (no early exit that leaks the length or prefix). */
function safeEqual(a, b) {
  const digestA = createHash('sha256').update(String(a)).digest();
  const digestB = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(digestA, digestB);
}

/** True only if BOTH username and password match. Both are always compared. */
export function verifyCredentials(username, password, config = env) {
  if (!config.ADMIN_ENABLED) return false;
  const userOk = safeEqual(username, config.ADMIN_USERNAME);
  const passOk = safeEqual(password, config.ADMIN_PASSWORD);
  return userOk && passOk;
}

export function hashToken(token, secret = env.SESSION_SECRET) {
  return createHmac('sha256', secret).update(token).digest('hex');
}

/** Creates a session and returns the raw token (only ever sent to the browser). */
export async function createSession(username) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + env.SESSION_TTL_HOURS * 60 * 60 * 1000);

  // Housekeeping: remove expired sessions.
  await prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.adminSession.create({ data: { tokenHash: hashToken(token), username, expiresAt } });
  return { token, expiresAt };
}

/** Returns { username, expiresAt } for a valid, unexpired token, otherwise null. */
export async function findSession(token) {
  if (!env.ADMIN_ENABLED || typeof token !== 'string' || token.length < 20 || token.length > 100) return null;
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { username: true, expiresAt: true },
  });
  if (!session || session.expiresAt <= new Date()) return null;
  return session;
}

export async function deleteSession(token) {
  if (!env.ADMIN_ENABLED || typeof token !== 'string') return;
  await prisma.adminSession.deleteMany({ where: { tokenHash: hashToken(token) } });
}

/** Cookie options: HTTP-only, Secure, SameSite=Strict, limited to the admin API. */
export function sessionCookieOptions(expiresAt) {
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: 'strict',
    path: SESSION_COOKIE_PATH,
    ...(expiresAt ? { expires: expiresAt } : {}),
  };
}

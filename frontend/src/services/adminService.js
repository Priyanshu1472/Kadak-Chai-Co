// Admin service: talks to the protected /api/admin endpoints.
// Authentication uses an HTTP-only session cookie set by the server, so this
// code never sees or stores a token (nothing in localStorage/sessionStorage).
import { apiRequest } from './apiClient.js';
import { ADMIN_PAGE_SIZE } from '../utils/constants.js';

/** True when the server says the admin session is missing or expired. */
export const isUnauthorized = (error) => error?.status === 401;

// ---------- Auth ----------

export async function login(username, password) {
  const { admin } = await apiRequest('/admin/login', { method: 'POST', body: { username, password } });
  return admin;
}

export async function logout() {
  await apiRequest('/admin/logout', { method: 'POST' });
}

/** Returns the signed-in admin ({ username, expiresAt }) or null when not signed in. */
export async function getSession() {
  try {
    const { admin } = await apiRequest('/admin/session');
    return admin;
  } catch (error) {
    if (isUnauthorized(error)) return null;
    throw error;
  }
}

// ---------- Submissions ----------

/**
 * Lists submissions (newest first), filtered on the server.
 * @returns {Promise<{ submissions: object[], total: number, page: number, pageSize: number }>}
 */
export async function getSubmissions({ status = 'all', search = '', page = 1, pageSize = ADMIN_PAGE_SIZE } = {}) {
  const params = new URLSearchParams();
  if (status !== 'all') params.set('status', status);
  if (search.trim()) params.set('q', search.trim());
  if (page > 1) params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  return apiRequest(`/admin/submissions?${params}`);
}

/** `id` is the submission's public reference (slug). */
export async function getSubmissionById(id) {
  const { submission } = await apiRequest(`/admin/submissions/${encodeURIComponent(id)}`);
  return submission;
}

/** Manually approve or reject a story that is awaiting review. */
export async function updateSubmissionStatus(id, status) {
  const { submission } = await apiRequest(`/admin/submissions/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return submission;
}

/** Counts per status: { total, approved, rejected, pending_review, pending }. */
export async function getStats() {
  const { stats } = await apiRequest('/admin/stats');
  return stats;
}

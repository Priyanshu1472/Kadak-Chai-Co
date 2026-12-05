// Admin service.
// MOCK: keeps submissions in memory, so changes reset when the page reloads.
// Replace each function body with a real API call later, keeping the same signatures.
import { mockSubmissions } from '../data/mockSubmissions.js';
import { delay } from '../utils/delay.js';
import { MOCK_DELAY_MS, SUBMISSION_STATUS } from '../utils/constants.js';

const SESSION_KEY = 'kc_admin_session';

// Copy so the original mock data is never mutated.
let submissions = mockSubmissions.map((item) => ({ ...item }));

/** Test helper: restores the original mock data. */
export function resetMockSubmissions() {
  submissions = mockSubmissions.map((item) => ({ ...item }));
}

// ---------- Auth (mock) ----------

/**
 * MOCK login: accepts any valid email + password (min 6 chars).
 * There is NO real security here. Real authentication is built in the backend phase.
 */
export async function login(email, password) {
  await delay(MOCK_DELAY_MS);
  if (!email || !password) throw new Error('Email and password are required.');
  const session = { email, name: 'Campaign Admin' };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

export function getSession() {
  const raw = sessionStorage.getItem(SESSION_KEY);
  return raw ? JSON.parse(raw) : null;
}

// ---------- Submissions (mock) ----------

export async function getSubmissions() {
  await delay(MOCK_DELAY_MS / 2);
  return submissions.map((item) => ({ ...item }));
}

export async function getSubmissionById(id) {
  await delay(MOCK_DELAY_MS / 2);
  const found = submissions.find((item) => item.id === id);
  if (!found) throw new Error(`Submission ${id} not found.`);
  return { ...found };
}

export async function updateSubmissionStatus(id, status) {
  if (!Object.values(SUBMISSION_STATUS).includes(status)) {
    throw new Error(`Invalid status: ${status}`);
  }
  await delay(MOCK_DELAY_MS);
  submissions = submissions.map((item) => (item.id === id ? { ...item, status } : item));
  return getSubmissionById(id);
}

/** Counts submissions per status for the dashboard cards. */
export function getStats(list) {
  return {
    total: list.length,
    pending: list.filter((item) => item.status === SUBMISSION_STATUS.PENDING).length,
    approved: list.filter((item) => item.status === SUBMISSION_STATUS.APPROVED).length,
    rejected: list.filter((item) => item.status === SUBMISSION_STATUS.REJECTED).length,
  };
}

/** Filters by status and a search term (matches name, city, story or ID). */
export function filterSubmissions(list, { status = 'all', search = '' } = {}) {
  const term = search.trim().toLowerCase();
  return list.filter((item) => {
    const matchesStatus = status === 'all' || item.status === status;
    const matchesSearch =
      !term ||
      [item.fullName, item.city, item.story, item.id].some((field) =>
        field.toLowerCase().includes(term)
      );
    return matchesStatus && matchesSearch;
  });
}

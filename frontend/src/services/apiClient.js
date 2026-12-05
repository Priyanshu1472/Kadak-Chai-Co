// Small fetch wrapper for the Kadak Chai API.
// - Sends/receives JSON
// - Turns the backend error format { error: { code, message, details } }
//   into an ApiError with a user-friendly message.
// In development, Vite proxies /api to the backend (see vite.config.js).

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'NETWORK_ERROR', details } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      // Sends the HTTP-only admin session cookie (same origin only).
      credentials: 'same-origin',
    });
  } catch {
    throw new ApiError('We could not reach the server. Please check your connection and try again.');
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // A 5xx without our JSON error body means the API itself did not answer
    // (e.g. backend stopped: the Vite dev proxy then returns an empty 500).
    if (response.status >= 500 && !data?.error) {
      throw new ApiError('Our server is not responding right now. Please try again in a moment.', {
        status: response.status,
        code: 'SERVER_UNAVAILABLE',
      });
    }

    const apiError = data?.error;
    // For validation errors, show the first field message (it is the most useful).
    const firstDetail = apiError?.details ? Object.values(apiError.details)[0] : null;
    throw new ApiError(firstDetail || apiError?.message || 'Something went wrong. Please try again.', {
      status: response.status,
      code: apiError?.code ?? 'HTTP_ERROR',
      details: apiError?.details,
    });
  }

  return data;
}

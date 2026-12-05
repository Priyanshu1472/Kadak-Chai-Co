import { describe, it, expect } from 'vitest';
import {
  getSession,
  getStats,
  getSubmissionById,
  getSubmissions,
  login,
  logout,
  updateSubmissionStatus,
} from '../src/services/adminService.js';
import { ApiError } from '../src/services/apiClient.js';
import { TEST_ADMIN, installFakeAdminApi, makeSubmission } from './fakeAdminApi.js';

describe('adminService (real API client)', () => {
  it('logs in with username/password and sends cookies same-origin only', async () => {
    const api = installFakeAdminApi();
    await expect(login(TEST_ADMIN.username, TEST_ADMIN.password)).resolves.toEqual({ username: TEST_ADMIN.username });

    const call = api.state.calls[0];
    expect(call).toMatchObject({ method: 'POST', path: '/api/admin/login', body: TEST_ADMIN });
    expect(call.options.credentials).toBe('same-origin');
  });

  it('stores nothing in browser storage (the session is an HTTP-only cookie)', async () => {
    installFakeAdminApi();
    await login(TEST_ADMIN.username, TEST_ADMIN.password);
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
  });

  it('shows the server message for wrong credentials', async () => {
    installFakeAdminApi();
    const error = await login(TEST_ADMIN.username, 'wrong').catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(401);
    expect(error.message).toBe('Invalid username or password.');
  });

  it('getSession returns null when signed out and the admin when signed in', async () => {
    const api = installFakeAdminApi();
    await expect(getSession()).resolves.toBeNull();
    api.state.loggedIn = true;
    await expect(getSession()).resolves.toEqual({ username: TEST_ADMIN.username });
    await logout();
    expect(api.state.calls.at(-1)).toMatchObject({ method: 'POST', path: '/api/admin/logout' });
    await expect(getSession()).resolves.toBeNull();
  });

  it('getSession throws for errors other than 401 (e.g. server down)', async () => {
    installFakeAdminApi().fetchSpy.mockResolvedValueOnce(new Response('', { status: 502 }));
    await expect(getSession()).rejects.toThrow('server is not responding');
  });

  it('builds list queries and encodes references', async () => {
    const api = installFakeAdminApi({ loggedIn: true, submissions: [makeSubmission({ id: 'a-b-1', status: 'pending_review' })] });

    await getSubmissions();
    expect(api.state.calls.at(-1).query).toEqual({ pageSize: '25' });

    await getSubmissions({ status: 'pending_review', search: '  pune ', page: 3 });
    expect(api.state.calls.at(-1).query).toEqual({ status: 'pending_review', q: 'pune', page: '3', pageSize: '25' });

    await getSubmissionById('a-b-1');
    expect(api.state.calls.at(-1).path).toBe('/api/admin/submissions/a-b-1');

    const updated = await updateSubmissionStatus('a-b-1', 'approved');
    expect(api.state.calls.at(-1)).toMatchObject({ method: 'PATCH', path: '/api/admin/submissions/a-b-1/status', body: { status: 'approved' } });
    expect(updated.status).toBe('approved');

    await expect(getStats()).resolves.toMatchObject({ total: 1, approved: 1 });
  });

  it('surfaces 401 when the session has expired', async () => {
    installFakeAdminApi({ loggedIn: false });
    const error = await getStats().catch((e) => e);
    expect(error.status).toBe(401);
  });
});

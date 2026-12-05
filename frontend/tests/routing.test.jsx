import { beforeEach, describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { TEST_ADMIN, installFakeAdminApi, makeSubmission } from './fakeAdminApi.js';
import { installFakeStoriesApi } from './fakeStoriesApi.js';

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  return userEvent.setup();
}

describe('routing', () => {
  // Public pages load the story wall; admin tests replace this with their own fake.
  beforeEach(() => {
    installFakeStoriesApi();
  });

  it('renders the home page', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: /every cup has a story/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /three steps/i })).toBeInTheDocument();
  });

  it('navigates from the home page to the submission form', async () => {
    const user = renderAt('/');
    await user.click(screen.getAllByRole('link', { name: /share your chai break/i })[0]);
    expect(screen.getByRole('heading', { level: 1, name: /share your chai break/i })).toBeInTheDocument();
  });

  it('shows a 404 page for unknown routes', () => {
    renderAt('/nope');
    expect(screen.getByRole('heading', { name: /this cup is empty/i })).toBeInTheDocument();
  });

  it('redirects to login when visiting the dashboard while logged out', async () => {
    const api = installFakeAdminApi({ loggedIn: false });
    renderAt('/admin');
    expect(await screen.findByRole('heading', { name: /admin sign in/i })).toBeInTheDocument();
    // No admin data was requested without a session.
    expect(api.state.calls.map((c) => c.path)).not.toContain('/api/admin/submissions');
  });

  it('shows the server error for wrong credentials and clears the password', async () => {
    installFakeAdminApi();
    const user = renderAt('/admin/login');
    await user.type(screen.getByLabelText(/username/i), TEST_ADMIN.username);
    await user.type(screen.getByLabelText(/password/i), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText('Invalid username or password.')).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toHaveValue('');
  });

  it('logs in, opens the dashboard and logs out again', async () => {
    const api = installFakeAdminApi({ submissions: [makeSubmission()] });
    const user = renderAt('/admin/login');
    await user.type(screen.getByLabelText(/username/i), TEST_ADMIN.username);
    await user.type(screen.getByLabelText(/password/i), TEST_ADMIN.password);
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getAllByText(TEST_ADMIN.username).length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole('button', { name: /log out/i })[0]);
    expect(await screen.findByRole('heading', { name: /admin sign in/i })).toBeInTheDocument();
    expect(api.state.loggedIn).toBe(false);
  });

  it('skips the login form when already signed in', async () => {
    installFakeAdminApi({ loggedIn: true });
    renderAt('/admin/login');
    expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  });
});

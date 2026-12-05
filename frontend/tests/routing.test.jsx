import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  return userEvent.setup();
}

describe('routing', () => {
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

  it('redirects to login when visiting the dashboard while logged out', () => {
    renderAt('/admin');
    expect(screen.getByRole('heading', { name: /admin sign in/i })).toBeInTheDocument();
  });

  it('logs in and opens the dashboard', async () => {
    const user = renderAt('/admin/login');
    await user.type(screen.getByLabelText(/email/i), 'admin@kadakchai.co');
    await user.type(screen.getByLabelText(/password/i), 'secret1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  });
});

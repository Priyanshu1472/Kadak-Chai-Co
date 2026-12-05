import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { installFakeAdminApi, makeSubmission } from './fakeAdminApi.js';

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  return userEvent.setup();
}

// Rows of the desktop table (the mobile list is a separate <ul>).
const tableRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);
const statValue = (label) => screen.getByText(label, { selector: 'p' }).parentElement.parentElement;

function seedSubmissions() {
  return [
    makeSubmission({ id: 'priya-bengaluru-aaa111', fullName: 'Priya Nair', city: 'Bengaluru', status: 'pending_review', aiStatus: 'failed', aiDecision: null, aiCategory: null, aiCaption: null, aiReason: 'AI moderation failed: timeout. Needs manual review.' }),
    makeSubmission({ id: 'vikram-chandigarh-bbb222', fullName: 'Vikram Singh', city: 'Chandigarh', status: 'approved', aiCategory: 'nostalgic', aiCaption: 'Saucer chai, dhaba wisdom' }),
    makeSubmission({ id: 'rohit-lucknow-ccc333', fullName: 'Rohit Sharma', city: 'Lucknow', status: 'rejected', aiDecision: 'reject', aiReason: 'Contains a link.', aiCaption: null }),
    makeSubmission({ id: 'sneha-mumbai-ddd444', fullName: 'Sneha Kulkarni', city: 'Mumbai', status: 'approved' }),
  ];
}

describe('Admin dashboard (real API client, fake server)', () => {
  it('shows statistics and submissions from the API', async () => {
    installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    renderAt('/admin');

    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(tableRows()).toHaveLength(4);
    await waitFor(() => expect(statValue('Total submissions')).toHaveTextContent('4'));
    expect(statValue('Approved')).toHaveTextContent('2');
    expect(statValue('Rejected')).toHaveTextContent('1');
    expect(within(screen.getByRole('table')).getByText('Pending review')).toBeInTheDocument(); // status badge label
    expect(screen.getByText('Showing 1–4 of 4')).toBeInTheDocument();
    expect(screen.queryByText(/mock data/i)).not.toBeInTheDocument();
  });

  it('filters by status on the server, including pending_review', async () => {
    const api = installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = renderAt('/admin');
    await screen.findByRole('table');

    await user.click(screen.getByRole('tab', { name: /pending review/i }));
    await waitFor(() => expect(tableRows()).toHaveLength(1));
    expect(within(screen.getByRole('table')).getByText('Priya Nair')).toBeInTheDocument();
    expect(api.state.calls.at(-1).query.status).toBe('pending_review');

    await user.click(screen.getByRole('tab', { name: /rejected/i }));
    await waitFor(() => expect(within(screen.getByRole('table')).getByText('Rohit Sharma')).toBeInTheDocument());
    expect(tableRows()).toHaveLength(1);

    await user.click(screen.getByRole('tab', { name: /approved/i }));
    await waitFor(() => expect(tableRows()).toHaveLength(2));
  });

  it('searches (debounced) and shows an empty state', async () => {
    const api = installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = renderAt('/admin');
    await screen.findByRole('table');

    await user.type(screen.getByRole('searchbox'), 'mumbai');
    await waitFor(() => expect(tableRows()).toHaveLength(1));
    // One request for the finished term, not one per keystroke.
    expect(api.state.calls.filter((c) => c.path === '/api/admin/submissions' && c.query.q).map((c) => c.query.q)).toEqual(['mumbai']);

    await user.clear(screen.getByRole('searchbox'));
    await user.type(screen.getByRole('searchbox'), 'no such story');
    expect(await screen.findByText('No submissions found')).toBeInTheDocument();
  });

  it('keeps every keystroke when typing fast in the search box', async () => {
    // Found in the S8 browser audit: the box was bound to the URL, which the browser router
    // updates asynchronously, so fast typing lost characters ("bhopal" became "l").
    // jsdom's MemoryRouter updates synchronously and does NOT reproduce that race (this test
    // also passes on the old code); the fix was verified in Chrome. This test guards the
    // intended behaviour: the full text stays in the box and only one search request is made.
    const api = installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = userEvent.setup({ delay: null }); // no pause between keystrokes
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await screen.findByRole('table');

    await user.type(screen.getByRole('searchbox'), 'mumbai');
    expect(screen.getByRole('searchbox')).toHaveValue('mumbai');
    await waitFor(() => expect(tableRows()).toHaveLength(1));
    expect(api.state.calls.filter((c) => c.path === '/api/admin/submissions' && c.query.q).map((c) => c.query.q)).toEqual(['mumbai']);
  });

  it('pages through long lists', async () => {
    const many = Array.from({ length: 30 }, (_, i) => makeSubmission({ id: `user-city-${String(i).padStart(6, '0')}`, fullName: `User ${i}` }));
    installFakeAdminApi({ loggedIn: true, submissions: many });
    const user = renderAt('/admin');

    expect(await screen.findByText('Showing 1–25 of 30')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(await screen.findByText('Showing 26–30 of 30')).toBeInTheDocument();
    expect(tableRows()).toHaveLength(5);
  });

  it('shows story details with the AI decision, reason, category and caption', async () => {
    installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    renderAt('/admin/submissions/vikram-chandigarh-bbb222');

    expect(await screen.findByRole('heading', { name: 'Vikram Singh' })).toBeInTheDocument();
    const panel = screen.getByRole('region', { name: /ai moderation/i });
    expect(within(panel).getByText('Analysed')).toBeInTheDocument();
    expect(within(panel).getByText('Approved')).toBeInTheDocument();
    expect(within(panel).getByText('A warm, genuine chai moment.')).toBeInTheDocument();
    expect(within(panel).getByText('Nostalgic')).toBeInTheDocument();
    expect(within(panel).getByText('“Saucer chai, dhaba wisdom”')).toBeInTheDocument();
    expect(within(panel).getByText(/openai\/gpt-oss-20b/)).toBeInTheDocument();
    expect(screen.getByText('ananya@example.com')).toBeInTheDocument(); // admins can see contact details

    // Already decided by the AI: no approve/reject buttons
    expect(screen.queryByRole('button', { name: /^approve$/i })).not.toBeInTheDocument();
    expect(screen.getByText(/only stories awaiting review/i)).toBeInTheDocument();
  });

  it('lets an admin approve a pending_review story', async () => {
    const api = installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = renderAt('/admin/submissions/priya-bengaluru-aaa111');

    expect(await screen.findByRole('heading', { name: 'Priya Nair' })).toBeInTheDocument();
    expect(screen.getByText('Check failed')).toBeInTheDocument();
    expect(screen.getByText(/the ai check failed/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^approve$/i }));
    expect(await screen.findByText('Story approved.')).toBeInTheDocument();
    expect(api.state.calls.at(-1)).toMatchObject({ method: 'PATCH', body: { status: 'approved' } });
    expect(screen.getByText(/test-admin ·/)).toBeInTheDocument(); // manual decision recorded
    expect(screen.queryByRole('button', { name: /^approve$/i })).not.toBeInTheDocument();
  });

  it('lets an admin reject a pending_review story', async () => {
    installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = renderAt('/admin/submissions/priya-bengaluru-aaa111');
    await user.click(await screen.findByRole('button', { name: /^reject$/i }));
    expect(await screen.findByText('Story rejected.')).toBeInTheDocument();
  });

  it('shows an error for an unknown submission', async () => {
    installFakeAdminApi({ loggedIn: true, submissions: [] });
    renderAt('/admin/submissions/does-not-exist');
    expect(await screen.findByText('Submission not found.')).toBeInTheDocument();
  });

  it('sends the admin to the login page when the session expires', async () => {
    const api = installFakeAdminApi({ loggedIn: true, submissions: seedSubmissions() });
    const user = renderAt('/admin');
    await screen.findByRole('table');

    api.expireSession();
    await user.click(screen.getByRole('tab', { name: /rejected/i }));
    expect(await screen.findByRole('heading', { name: /admin sign in/i })).toBeInTheDocument();
  });
});

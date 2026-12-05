import { beforeEach, describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import AdminDashboardPage from '../src/pages/AdminDashboardPage.jsx';
import SubmissionDetailPage from '../src/pages/SubmissionDetailPage.jsx';
import { resetMockSubmissions } from '../src/services/adminService.js';

function renderDashboard(path = '/admin') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="/admin/submissions/:id" element={<SubmissionDetailPage />} />
      </Routes>
    </MemoryRouter>
  );
  return userEvent.setup();
}

// Rows of the desktop table (the mobile list is a separate <ul>).
const tableRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);

describe('Admin dashboard', () => {
  beforeEach(() => {
    resetMockSubmissions();
  });

  it('shows stats and all submissions', async () => {
    renderDashboard();
    expect(await screen.findByRole('table')).toBeInTheDocument();
    expect(tableRows()).toHaveLength(12);
    expect(screen.getByText('Total submissions').parentElement.parentElement).toHaveTextContent('12');
  });

  it('filters by status tab and search', async () => {
    const user = renderDashboard();
    await screen.findByRole('table');

    await user.click(screen.getByRole('tab', { name: /rejected/i }));
    expect(tableRows()).toHaveLength(2);

    await user.click(screen.getByRole('tab', { name: /all/i }));
    await user.type(screen.getByRole('searchbox'), 'kochi chai that does not exist');
    expect(screen.getByText('No submissions found')).toBeInTheDocument();
  });

  it('opens a submission and approves it', async () => {
    const user = renderDashboard('/admin/submissions/SUB-1012');
    expect(await screen.findByRole('heading', { name: 'Priya Nair' })).toBeInTheDocument();
    expect(screen.getByText('Not analysed yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^approve$/i }));
    expect(await screen.findByText('Submission approved.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /approved/i })).toBeDisabled();
  });
});

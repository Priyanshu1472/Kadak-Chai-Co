import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SubmissionSuccess from '../src/components/submission/SubmissionSuccess.jsx';

function renderSuccess(props) {
  render(
    <MemoryRouter>
      <SubmissionSuccess name="Ananya Rao" referenceId="ananya-pune-abc123" onReset={vi.fn()} {...props} />
    </MemoryRouter>
  );
}

describe('SubmissionSuccess', () => {
  it('approved: says the story is live and links to its public page', () => {
    renderSuccess({ status: 'approved' });
    expect(screen.getByRole('heading', { name: 'Your story is live, Ananya!' })).toBeInTheDocument();
    expect(screen.getByText(/has been approved/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View your story' })).toHaveAttribute('href', '/stories/ananya-pune-abc123');
  });

  it('rejected: explains politely, with no story link and no approval claim', () => {
    renderSuccess({ status: 'rejected' });
    expect(screen.getByText(/couldn't approve this story/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View your story' })).not.toBeInTheDocument();
    expect(screen.queryByText(/is live|has been approved/i)).not.toBeInTheDocument();
  });

  it('pending_review: confirms receipt and mentions the manual review', () => {
    renderSuccess({ status: 'pending_review' });
    expect(screen.getByRole('heading', { name: 'Thank you, Ananya!' })).toBeInTheDocument();
    expect(screen.getByText(/manual review/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'View your story' })).not.toBeInTheDocument();
  });

  it.each([['pending'], ['unknown'], [undefined], ['approved-ish'], [null]])(
    'never claims approval for status %s',
    (status) => {
      renderSuccess({ status });
      expect(screen.getByText(/received your story/i)).toBeInTheDocument();
      expect(screen.queryByText(/is live|has been approved/i)).not.toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'View your story' })).not.toBeInTheDocument();
    }
  );

  it('scrolls the result into view', () => {
    vi.mocked(Element.prototype.scrollIntoView).mockClear();
    renderSuccess({ status: 'rejected' });
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('approved without a reference: no broken link, no reference line', () => {
    renderSuccess({ status: 'approved', referenceId: null });
    expect(screen.queryByRole('link', { name: 'View your story' })).not.toBeInTheDocument();
    expect(screen.queryByText(/Reference:/)).not.toBeInTheDocument();
  });
});

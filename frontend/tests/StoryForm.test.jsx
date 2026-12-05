import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import StoryForm from '../src/components/submission/StoryForm.jsx';
import { submitStory } from '../src/services/storyService.js';

vi.mock('../src/services/storyService.js', () => ({ submitStory: vi.fn() }));

function renderForm() {
  render(
    <MemoryRouter>
      <StoryForm />
    </MemoryRouter>
  );
  return userEvent.setup();
}

async function fillValidForm(user) {
  await user.type(screen.getByLabelText(/full name/i), 'Ananya Rao');
  await user.type(screen.getByLabelText(/^city/i), 'Pune');
  await user.type(screen.getByLabelText(/email or phone/i), '9876543210');
  await user.type(screen.getByLabelText(/chai-break story/i), 'Cutting chai at the tapri fixed my Monday.');
  await user.click(screen.getByRole('checkbox'));
}

describe('StoryForm', () => {
  // Braces matter: a function returned from beforeEach is run as a teardown hook.
  beforeEach(() => {
    vi.mocked(submitStory).mockReset();
  });

  it('shows validation errors and does not submit an empty form', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('button', { name: /submit my story/i }));

    expect(screen.getByText('Please enter your full name.')).toBeInTheDocument();
    expect(screen.getByText('Please accept the terms to continue.')).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveFocus();
    expect(submitStory).not.toHaveBeenCalled();
  });

  it('updates the character counter and caps the story at 300 characters', async () => {
    const user = renderForm();
    const story = screen.getByLabelText(/chai-break story/i);
    await user.type(story, 'Masala');
    expect(screen.getByTestId('char-counter')).toHaveTextContent('6/300');
    expect(story).toHaveAttribute('maxLength', '300');
  });

  it('clears a field error once the value becomes valid', async () => {
    const user = renderForm();
    await user.click(screen.getByRole('button', { name: /submit my story/i }));
    await user.type(screen.getByLabelText(/full name/i), 'Ananya');
    expect(screen.queryByText('Please enter your full name.')).not.toBeInTheDocument();
  });

  it('shows the success state after a successful submission', async () => {
    vi.mocked(submitStory).mockResolvedValue({ id: 'SUB-42', status: 'pending' });
    const user = renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /submit my story/i }));

    expect(await screen.findByText('Thank you, Ananya!')).toBeInTheDocument();
    expect(screen.getByText(/SUB-42/)).toBeInTheDocument();
    expect(submitStory).toHaveBeenCalledWith(expect.objectContaining({ fullName: 'Ananya Rao', consent: true }));
  });

  it('passes the status returned by the API to the success screen', async () => {
    vi.mocked(submitStory).mockResolvedValue({ id: 'ananya-pune-abc123', status: 'approved' });
    const user = renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /submit my story/i }));
    expect(await screen.findByText('Your story is live, Ananya!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View your story' })).toHaveAttribute('href', '/stories/ananya-pune-abc123');
  });

  it('shows the rejection message when the API rejects the story', async () => {
    vi.mocked(submitStory).mockResolvedValue({ id: 'ananya-pune-abc123', status: 'rejected' });
    const user = renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /submit my story/i }));
    expect(await screen.findByText(/couldn't approve this story/i)).toBeInTheDocument();
  });

  it('shows an error and keeps the answers when submission fails', async () => {
    vi.mocked(submitStory).mockRejectedValue(new Error('Network error.'));
    const user = renderForm();
    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /submit my story/i }));

    expect(await screen.findByText("We couldn't submit your story")).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toHaveValue('Ananya Rao');
  });
});

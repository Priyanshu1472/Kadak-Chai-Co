import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App.jsx';
import { installFakeStoriesApi, makeStory } from './fakeStoriesApi.js';

function renderAt(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );
  return userEvent.setup();
}

const wall = () => screen.getByRole('heading', { name: /chai breaks worth sharing/i }).closest('section');

describe('story wall (home page)', () => {
  it('shows a loading state, then real stories with caption, category, name and city', async () => {
    const api = installFakeStoriesApi({ stories: [makeStory(1, { category: 'funny', caption: 'Chai saves Monday' })], delay: 20 });
    renderAt('/');
    expect(within(wall()).getByText(/loading stories/i)).toBeInTheDocument();

    expect(await within(wall()).findByText('Chai saves Monday')).toBeInTheDocument();
    expect(within(wall()).getByText('Story number 1 about a lovely cup of chai.')).toBeInTheDocument();
    expect(within(wall()).getByText('Person1 K.')).toBeInTheDocument();
    expect(within(wall()).getByText('City1')).toBeInTheDocument();
    expect(within(wall()).getByText('Funny')).toBeInTheDocument();
    expect(api.calls).toContain('/api/entries?page=1&pageSize=6');
    // No more illustrative examples.
    expect(screen.queryByText(/example stories for illustration/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Ananya R.')).not.toBeInTheDocument();
  });

  it('links every card to its public story page', async () => {
    installFakeStoriesApi({ stories: [makeStory(1), makeStory(2)] });
    renderAt('/');
    const link = await within(wall()).findByRole('link', { name: "Read Person2 K.'s story from City2" });
    expect(link).toHaveAttribute('href', '/stories/story-2-abc2');
  });

  it('loads more stories until there are no more', async () => {
    const api = installFakeStoriesApi({ stories: Array.from({ length: 8 }, (_, i) => makeStory(i + 1)) });
    const user = renderAt('/');
    await within(wall()).findByText('Caption 6');
    expect(within(wall()).queryByText('Caption 7')).not.toBeInTheDocument();

    await user.click(within(wall()).getByRole('button', { name: /load more stories/i }));
    expect(await within(wall()).findByText('Caption 8')).toBeInTheDocument();
    expect(within(wall()).getAllByRole('article')).toHaveLength(8);
    expect(within(wall()).queryByRole('button', { name: /load more/i })).not.toBeInTheDocument();
    expect(api.calls).toContain('/api/entries?page=2&pageSize=6');
  });

  it('shows an empty state with a call to action', async () => {
    installFakeStoriesApi({ stories: [] });
    renderAt('/');
    expect(await within(wall()).findByText(/no stories on the wall yet/i)).toBeInTheDocument();
    expect(within(wall()).getByRole('link', { name: /share your chai break/i })).toHaveAttribute('href', '/submit');
  });

  it('shows an error with a retry, and recovers', async () => {
    const fail = new Set([1]);
    installFakeStoriesApi({ stories: [makeStory(1)], fail });
    const user = renderAt('/');
    expect(await within(wall()).findByText('Stories unavailable')).toBeInTheDocument();

    fail.clear();
    await user.click(within(wall()).getByRole('button', { name: /try again/i }));
    expect(await within(wall()).findByText('Caption 1')).toBeInTheDocument();
  });

  it('keeps loaded stories when loading more fails', async () => {
    installFakeStoriesApi({ stories: Array.from({ length: 7 }, (_, i) => makeStory(i + 1)), fail: new Set([2]) });
    const user = renderAt('/');
    await within(wall()).findByText('Caption 6');
    await user.click(within(wall()).getByRole('button', { name: /load more stories/i }));
    expect(await within(wall()).findByText('Could not load more stories')).toBeInTheDocument();
    expect(within(wall()).getAllByRole('article')).toHaveLength(6);
  });

  it('ignores malformed items in the API answer', async () => {
    installFakeStoriesApi({ stories: [makeStory(1), { slug: '../evil', story: 'x' }, { slug: 'no-story' }] });
    renderAt('/');
    await within(wall()).findByText('Caption 1');
    expect(within(wall()).getAllByRole('article')).toHaveLength(1);
  });
});

describe('public story page (/stories/:slug)', () => {
  it('shows an approved story', async () => {
    installFakeStoriesApi({ stories: [makeStory(3, { category: 'nostalgic', caption: 'Old memories, fresh chai' })] });
    renderAt('/stories/story-3-abc3');
    expect(await screen.findByRole('heading', { level: 1, name: 'Old memories, fresh chai' })).toBeInTheDocument();
    expect(screen.getByText('Story number 3 about a lovely cup of chai.')).toBeInTheDocument();
    expect(screen.getByText('Person3 K.')).toBeInTheDocument();
    expect(screen.getByText('Nostalgic')).toBeInTheDocument();
  });

  it('falls back to a title when there is no caption', async () => {
    installFakeStoriesApi({ stories: [makeStory(4, { caption: null, category: null })] });
    renderAt('/stories/story-4-abc4');
    expect(await screen.findByRole('heading', { level: 1, name: "Person4 K.'s chai break" })).toBeInTheDocument();
  });

  it('shows "not found" for stories that are not public (API 404)', async () => {
    const api = installFakeStoriesApi({ stories: [] });
    renderAt('/stories/hidden-pending-xyz');
    expect(await screen.findByRole('heading', { name: 'Story not found' })).toBeInTheDocument();
    expect(api.calls).toContain('/api/entries/hidden-pending-xyz');
  });

  it('shows "not found" for invalid links without calling the API', async () => {
    const api = installFakeStoriesApi({ stories: [] });
    renderAt('/stories/NOT_A_SLUG');
    expect(await screen.findByRole('heading', { name: 'Story not found' })).toBeInTheDocument();
    expect(api.calls).toEqual([]);
  });

  it('shows an error with a retry when the server fails', async () => {
    let calls = 0;
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
      calls += 1;
      return calls === 1
        ? new Response('', { status: 503 })
        : new Response(JSON.stringify({ entry: { slug: 'story-5-abc5', story: 'Back again.', displayName: 'A B.', city: 'Goa' } }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    });
    const user = renderAt('/stories/story-5-abc5');
    expect(await screen.findByText('Story unavailable')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /try again/i }));
    expect(await screen.findByText('Back again.')).toBeInTheDocument();
  });
});

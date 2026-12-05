import { useCallback, useEffect, useState } from 'react';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Spinner from '../ui/Spinner.jsx';
import { PenIcon } from '../ui/Icons.jsx';
import StoryCard from './StoryCard.jsx';
import { getStories } from '../../services/storyService.js';
import { CAMPAIGN_TAG } from '../../utils/constants.js';

// The #MyChaiBreak wall: a gallery of real APPROVED stories from the API,
// newest first. The newest story is shown as a large featured tile.
export default function FeaturedStories() {
  const [stories, setStories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0); // last loaded page
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPage = useCallback(async (nextPage) => {
    setLoading(true);
    setError('');
    try {
      const result = await getStories({ page: nextPage });
      // Skip duplicates in case a story was approved between two page loads.
      setStories((previous) => {
        const known = new Set(previous.map((item) => item.slug));
        return [...previous, ...result.stories.filter((item) => !known.has(item.slug))];
      });
      setHasMore(result.hasMore);
      setTotal(result.total);
      setPage(nextPage);
    } catch (err) {
      setError(err.message || 'We could not load the stories right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPage(1);
  }, [loadPage]);

  const isFirstLoad = page === 0;

  return (
    <section id="stories" aria-labelledby="stories-title" className="relative scroll-mt-20 overflow-hidden bg-cream-100 py-20 sm:py-24">
      {/* Oversized campaign hashtag in the background */}
      <p
        className="pointer-events-none absolute -right-6 top-6 select-none whitespace-nowrap font-display text-[5rem] font-semibold leading-none text-chai-300/20 sm:text-[8rem] lg:text-[11rem]"
        aria-hidden="true"
      >
        {CAMPAIGN_TAG}
      </p>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chai-600">The {CAMPAIGN_TAG} wall</p>
            <h2 id="stories-title" className="mt-3 text-4xl font-semibold tracking-tight text-brew-900 sm:text-5xl">
              Real cups. <span className="italic text-chai-600">Real moments.</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-brew-900/70">
              Funny, nostalgic and wholesome chai breaks shared by our community. Every story here was reviewed before it
              was poured onto the wall. Pick one, read it, pass it on.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4 lg:flex-col lg:items-end">
            {total > 0 && (
              <p className="whitespace-nowrap text-brew-900/70">
                <span className="block font-display text-4xl font-semibold text-brew-900 lg:text-right">{total}</span>
                {total === 1 ? 'story' : 'stories'} on the wall
              </p>
            )}
            <Button to="/submit" variant="dark" className="whitespace-nowrap">
              <PenIcon className="h-4 w-4" />
              Add your chai break
            </Button>
          </div>
        </div>

        {isFirstLoad && loading && (
          <div className="mt-14 flex items-center justify-center gap-3 py-10 text-brew-900/60">
            <Spinner /> Loading stories…
          </div>
        )}

        {isFirstLoad && !loading && error && (
          <div className="mx-auto mt-14 max-w-md space-y-4 text-center">
            <Alert variant="error" title="Stories unavailable">{error}</Alert>
            <Button variant="secondary" onClick={() => loadPage(1)}>
              Try again
            </Button>
          </div>
        )}

        {!isFirstLoad && stories.length === 0 && (
          <div className="mx-auto mt-14 max-w-md rounded-3xl border-2 border-dashed border-chai-300 bg-cream-50 px-6 py-12 text-center">
            <p className="font-display text-2xl font-semibold text-brew-900">The kettle's just on.</p>
            <p className="mt-2 text-brew-900/70">No stories on the wall yet. Yours could be the first!</p>
            <div className="mt-6">
              <Button to="/submit">Share your chai break</Button>
            </div>
          </div>
        )}

        {stories.length > 0 && (
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6" aria-label={`${CAMPAIGN_TAG} stories`}>
            {stories.map((item, index) => (
              <li key={item.slug} className={index === 0 ? 'sm:col-span-2 lg:row-span-2' : ''}>
                <StoryCard story={item} featured={index === 0} />
              </li>
            ))}
          </ul>
        )}

        {!isFirstLoad && error && (
          <div className="mx-auto mt-8 max-w-md">
            <Alert variant="error" title="Could not load more stories">{error}</Alert>
          </div>
        )}

        {!isFirstLoad && hasMore && (
          <div className="mt-10 text-center">
            <Button variant="secondary" loading={loading} onClick={() => loadPage(page + 1)}>
              {loading ? 'Loading…' : 'Load more stories'}
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

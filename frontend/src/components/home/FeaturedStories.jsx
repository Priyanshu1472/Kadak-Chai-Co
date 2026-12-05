import { useCallback, useEffect, useState } from 'react';
import SectionHeading from '../ui/SectionHeading.jsx';
import Alert from '../ui/Alert.jsx';
import Button from '../ui/Button.jsx';
import Spinner from '../ui/Spinner.jsx';
import StoryCard from './StoryCard.jsx';
import { getStories } from '../../services/storyService.js';
import { AI_CATEGORY_LABELS } from '../../utils/constants.js';

// The #MyChaiBreak story wall: real APPROVED stories from the API, newest first.
export default function FeaturedStories() {
  const [stories, setStories] = useState([]);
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
    <section id="stories" className="scroll-mt-20 bg-cream-100 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="From the wall"
          title="Chai breaks worth sharing"
          subtitle="Real #MyChaiBreak moments shared by our community."
        />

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
          <div className="mx-auto mt-14 max-w-md text-center">
            <p className="text-lg text-brew-900/70">No stories on the wall yet. Yours could be the first!</p>
            <div className="mt-6">
              <Button to="/submit">Share your chai break</Button>
            </div>
          </div>
        )}

        {stories.length > 0 && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((item) => (
              <StoryCard
                key={item.slug}
                name={item.displayName}
                city={item.city}
                story={item.story}
                caption={item.caption}
                moment={AI_CATEGORY_LABELS[item.category]}
                to={`/stories/${item.slug}`}
              />
            ))}
          </div>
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

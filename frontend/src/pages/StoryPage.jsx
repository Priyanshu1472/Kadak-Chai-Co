import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import { ArrowLeftIcon, MapPinIcon } from '../components/ui/Icons.jsx';
import { getStory } from '../services/storyService.js';
import { formatDate, getInitials } from '../utils/format.js';
import { AI_CATEGORY_LABELS, CAMPAIGN_TAG } from '../utils/constants.js';

// Public page for ONE approved story (/stories/:slug). Pending, pending_review
// and rejected stories are "not found": the API never returns them.
export default function StoryPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true, story: null, notFound: false, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState({ loading: true, story: null, notFound: false, error: '' });
    getStory(slug)
      .then((story) => !ignore && setState({ loading: false, story, notFound: false, error: '' }))
      .catch((error) => {
        if (ignore) return;
        if (error.status === 404 || error.status === 400) setState({ loading: false, story: null, notFound: true, error: '' });
        else setState({ loading: false, story: null, notFound: false, error: error.message });
      });
    return () => {
      ignore = true;
    };
  }, [slug, attempt]);

  const { loading, story, notFound, error } = state;

  return (
    <section className="bg-cream-50 py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link to="/#stories" className="inline-flex items-center gap-1.5 text-sm font-medium text-brew-900/60 hover:text-chai-600">
          <ArrowLeftIcon className="h-4 w-4" /> All stories
        </Link>

        {loading && (
          <div className="flex items-center justify-center gap-3 py-24 text-brew-900/60">
            <Spinner /> Loading story…
          </div>
        )}

        {notFound && (
          <div className="py-16 text-center">
            <h1 className="text-3xl font-semibold tracking-tight">Story not found</h1>
            <p className="mx-auto mt-3 max-w-md text-brew-900/70">
              This story doesn't exist or isn't on the {CAMPAIGN_TAG} wall.
            </p>
            <div className="mt-8">
              <Button to="/#stories" variant="secondary">
                Browse stories
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-10 space-y-4">
            <Alert variant="error" title="Story unavailable">{error}</Alert>
            <Button variant="secondary" onClick={() => setAttempt((n) => n + 1)}>
              Try again
            </Button>
          </div>
        )}

        {story && (
          <article className="mt-8 animate-fade-up rounded-3xl bg-white p-6 shadow-xl shadow-chai-700/5 ring-1 ring-brew-900/5 sm:p-10">
            {AI_CATEGORY_LABELS[story.category] && (
              <span className="rounded-full bg-cream-100 px-2.5 py-1 text-xs font-medium text-chai-700">
                {AI_CATEGORY_LABELS[story.category]}
              </span>
            )}
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              {story.caption || `${story.displayName}'s chai break`}
            </h1>
            <blockquote className="mt-6 border-l-4 border-chai-400 pl-4 font-display text-xl leading-relaxed text-brew-900">
              {story.story}
            </blockquote>
            <div className="mt-8 flex items-center gap-3 border-t border-brew-900/5 pt-5">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-chai-300 to-chai-500 text-sm font-bold text-white">
                {getInitials(story.displayName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-brew-900">{story.displayName}</p>
                <p className="flex items-center gap-1 text-sm text-brew-900/55">
                  <MapPinIcon className="h-3.5 w-3.5" /> {story.city}
                  {story.createdAt && <span aria-hidden="true">·</span>}
                  {story.createdAt && formatDate(story.createdAt)}
                </p>
              </div>
            </div>
          </article>
        )}

        {!loading && (
          <div className="mt-10 text-center">
            <Button to="/submit">Share your chai break</Button>
          </div>
        )}
      </div>
    </section>
  );
}

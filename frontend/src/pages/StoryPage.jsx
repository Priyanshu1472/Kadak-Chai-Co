import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ShareButton from '../components/ui/ShareButton.jsx';
import { ArrowLeftIcon, MapPinIcon } from '../components/ui/Icons.jsx';
import { getStory } from '../services/storyService.js';
import { formatDate, getInitials } from '../utils/format.js';
import { storyUrl } from '../utils/share.js';
import { themeFor } from '../utils/storyTheme.js';
import { AI_CATEGORY_LABELS, BRAND_NAME, CAMPAIGN_TAG } from '../utils/constants.js';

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
  const title = story ? story.caption || `${story.displayName}'s chai break` : '';
  const theme = themeFor(story?.category);

  // Browser tab title for this story (restored when leaving the page).
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = `${title} · ${CAMPAIGN_TAG} · ${BRAND_NAME}`;
    return () => {
      document.title = previous;
    };
  }, [title]);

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
          <article
            className={`relative mt-8 animate-fade-up overflow-hidden rounded-3xl p-6 shadow-xl shadow-chai-700/10 sm:p-10 ${theme.card}`}
          >
            {/* Chai-cup ring, as on the story wall */}
            <span
              className={`pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[12px] border-current ${theme.accent}`}
              aria-hidden="true"
            />
            <div className="relative flex flex-wrap items-center gap-2">
              <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.muted}`}>A {CAMPAIGN_TAG} story</span>
              {AI_CATEGORY_LABELS[story.category] && (
                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${theme.chip}`}>
                  {AI_CATEGORY_LABELS[story.category]}
                </span>
              )}
            </div>
            <h1 className="relative mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
            <span className={`relative mt-6 block h-12 font-display text-8xl leading-none ${theme.accent}`} aria-hidden="true">
              &ldquo;
            </span>
            <blockquote className={`relative font-display text-xl leading-relaxed sm:text-2xl ${theme.muted}`}>{story.story}</blockquote>
            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold ${theme.avatar}`} aria-hidden="true">
                  {getInitials(story.displayName)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{story.displayName}</p>
                  <p className={`flex items-center gap-1 text-sm ${theme.muted}`}>
                    <MapPinIcon className="h-3.5 w-3.5" /> {story.city}
                    {story.createdAt && <span aria-hidden="true">·</span>}
                    {story.createdAt && formatDate(story.createdAt)}
                  </p>
                </div>
              </div>
              <ShareButton
                url={storyUrl(story.slug)}
                title={`${story.displayName}'s ${CAMPAIGN_TAG} story`}
                text={`${title} ${CAMPAIGN_TAG}`}
                label="Share this story"
                tone={theme.tone}
              />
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

import { Link } from 'react-router-dom';
import ShareButton from '../ui/ShareButton.jsx';
import { ArrowRightIcon, MapPinIcon } from '../ui/Icons.jsx';
import { formatDate, getInitials } from '../../utils/format.js';
import { storyUrl } from '../../utils/share.js';
import { themeFor } from '../../utils/storyTheme.js';
import { AI_CATEGORY_LABELS, CAMPAIGN_TAG } from '../../utils/constants.js';

/**
 * One #MyChaiBreak moment on the wall. Only public fields are used:
 * slug, displayName ("Ananya R."), city, story, caption, category, createdAt.
 * `featured` = the large tile for the newest story.
 */
export default function StoryCard({ story, featured = false }) {
  const { slug, displayName, city, caption, category, createdAt } = story;
  const theme = themeFor(category);
  const categoryLabel = AI_CATEGORY_LABELS[category];
  const headingId = `story-${slug}-title`;
  const title = caption || `${displayName}'s chai break`;

  return (
    <article
      aria-labelledby={headingId}
      className={`relative flex h-full flex-col overflow-hidden rounded-3xl p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-chai-700/10 sm:p-7 ${theme.card} ${featured ? 'lg:p-10' : ''}`}
    >
      {/* Chai-cup ring, like the mark a cup leaves on a table */}
      <span
        className={`pointer-events-none absolute -right-10 -top-10 rounded-full border-[10px] border-current ${theme.accent} ${
          featured ? 'h-44 w-44' : 'h-28 w-28'
        }`}
        aria-hidden="true"
      />

      <div className="relative flex flex-wrap items-center gap-2">
        {categoryLabel && (
          <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${theme.chip}`}>{categoryLabel}</span>
        )}
        {featured && <span className={`text-xs font-semibold uppercase tracking-[0.2em] ${theme.muted}`}>Fresh from the kettle</span>}
      </div>

      <h3
        id={headingId}
        className={`relative mt-5 font-display font-semibold leading-tight tracking-tight ${featured ? 'text-3xl sm:text-4xl lg:text-5xl' : 'text-2xl'}`}
      >
        {title}
      </h3>

      {featured ? (
        <div className="relative mt-6 flex flex-1 flex-col">
          {/* One large quote mark gives the big tile its focal point */}
          <span className={`block h-12 font-display text-8xl leading-none lg:h-16 lg:text-9xl ${theme.accent}`} aria-hidden="true">
            &ldquo;
          </span>
          <blockquote className={`font-display text-xl leading-snug sm:text-2xl lg:text-3xl ${theme.muted}`}>{story.story}</blockquote>
        </div>
      ) : (
        <blockquote className={`relative mt-3 flex-1 leading-relaxed ${theme.muted}`}>{story.story}</blockquote>
      )}

      <div className="relative mt-6 flex items-center gap-3">
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-bold ${theme.avatar}`} aria-hidden="true">
          {getInitials(displayName)}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold">{displayName}</p>
          <p className={`flex items-center gap-1 text-sm ${theme.muted}`}>
            <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{city}</span>
            {createdAt && (
              <>
                <span aria-hidden="true">·</span>
                <span className="shrink-0">{formatDate(createdAt)}</span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-current/10 pt-4">
        <Link
          to={`/stories/${slug}`}
          aria-label={`View ${displayName}'s story`}
          className={`inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chai-500 ${theme.link}`}
        >
          View story <ArrowRightIcon className="h-4 w-4" />
        </Link>
        <ShareButton
          url={storyUrl(slug)}
          title={`${displayName}'s ${CAMPAIGN_TAG} story`}
          text={`${title} ${CAMPAIGN_TAG}`}
          accessibleName={`Share ${displayName}'s story`}
          tone={theme.tone}
        />
      </div>
    </article>
  );
}

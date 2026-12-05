import { Link } from 'react-router-dom';
import { MapPinIcon } from '../ui/Icons.jsx';
import { getInitials } from '../../utils/format.js';

// One story on the wall. `caption` (AI caption) and `to` (link to the story page) are optional.
export default function StoryCard({ name, city, story, moment, caption, to }) {
  const card = (
    <article className="group flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brew-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-chai-700/10">
      <span className="font-display text-5xl leading-none text-chai-300" aria-hidden="true">&ldquo;</span>
      {caption && <p className="mt-1 font-display text-lg font-semibold leading-snug text-brew-900">{caption}</p>}
      <p className={`${caption ? 'mt-2' : 'mt-1'} flex-1 leading-relaxed text-brew-800`}>{story}</p>
      <div className="mt-6 flex items-center gap-3 border-t border-brew-900/5 pt-4">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-chai-300 to-chai-500 text-sm font-bold text-white">
          {getInitials(name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-brew-900">{name}</p>
          <p className="flex items-center gap-1 text-sm text-brew-900/55">
            <MapPinIcon className="h-3.5 w-3.5" /> {city}
          </p>
        </div>
        {moment && (
          <span className="hidden rounded-full bg-cream-100 px-2.5 py-1 text-xs font-medium text-chai-700 sm:inline">
            {moment}
          </span>
        )}
      </div>
    </article>
  );

  if (!to) return card;
  return (
    <Link
      to={to}
      aria-label={`Read ${name}'s story from ${city}`}
      className="block h-full rounded-2xl focus:outline-none focus-visible:ring-4 focus-visible:ring-chai-500/30"
    >
      {card}
    </Link>
  );
}

import Button from '../ui/Button.jsx';
import { ArrowRightIcon, MapPinIcon, PenIcon } from '../ui/Icons.jsx';
import ChaiCup from './ChaiCup.jsx';
import { CAMPAIGN_TAG } from '../../utils/constants.js';

const STATS = [
  { value: '300', label: 'characters to tell it' },
  { value: '2 min', label: 'to share your story' },
  { value: '100%', label: 'kadak moments' },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Decorative warm glow */}
      <div className="pointer-events-none absolute -top-40 right-0 h-[32rem] w-[32rem] rounded-full bg-chai-300/30 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-cream-200 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 md:pt-16 lg:grid-cols-2 lg:px-8 lg:pb-28">
        <div className="animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-chai-700 shadow-sm ring-1 ring-chai-500/20">
            <span className="h-2 w-2 animate-pulse rounded-full bg-chai-500" aria-hidden="true" />
            Campaign now live · {CAMPAIGN_TAG}
          </p>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-brew-900 sm:text-5xl lg:text-6xl">
            Every cup has a <span className="italic text-chai-500">story.</span> What&apos;s yours?
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-brew-900/70">
            The tapri chat, the 4 pm office pause, the late-night study cup. Tell us about your
            favourite chai break and become part of the {CAMPAIGN_TAG} wall of stories.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/submit" size="lg">
              <PenIcon className="h-5 w-5" />
              Share your chai break
            </Button>
            <Button to="/#stories" variant="secondary" size="lg">
              Read stories
              <ArrowRightIcon className="h-5 w-5" />
            </Button>
          </div>

          <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-brew-900/10 pt-8">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-2xl font-semibold text-brew-900 sm:text-3xl">{stat.value}</dd>
                <dd className="mt-1 text-xs text-brew-900/60 sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

// Hero illustration: a steaming cup of chai with a floating example story card.
// The "group" class lets the cup react on hover (see .chai-* styles in index.css).
function HeroVisual() {
  return (
    <div className="group relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms] lg:max-w-none" aria-hidden="true">
      <div className="relative aspect-square overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brew-800 via-brew-900 to-brew-950 shadow-2xl shadow-brew-900/40 ring-1 ring-chai-500/20">
        {/* Warm window light from the top left, and a table surface at the bottom */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(232,184,109,0.35),transparent_55%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-chai-700/50 to-transparent" />
        <ChaiCup className="relative h-full w-full" />
      </div>

      {/* Floating story card */}
      {/* Sits lower and narrower on phones so it doesn't cover the saucer. */}
      <div className="absolute -bottom-12 -left-2 max-w-[12.5rem] rounded-2xl bg-white p-3.5 shadow-xl ring-1 ring-brew-900/5 transition-transform duration-500 group-hover:-translate-y-1 sm:-bottom-6 sm:-left-8 sm:max-w-[15rem] sm:p-4">
        <p className="text-sm leading-snug text-brew-800">&ldquo;Cutting chai at the tapri fixed my Monday.&rdquo;</p>
        <p className="mt-2 flex items-center gap-1 text-xs font-medium text-brew-900/55">
          <MapPinIcon className="h-3.5 w-3.5" /> Mumbai
        </p>
      </div>
      <div className="absolute -right-2 top-8 rounded-2xl bg-chai-500 px-4 py-3 text-sm font-semibold text-white shadow-xl sm:-right-6">
        {CAMPAIGN_TAG}
      </div>
    </div>
  );
}

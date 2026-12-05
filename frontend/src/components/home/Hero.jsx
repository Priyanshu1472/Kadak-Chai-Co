import Button from '../ui/Button.jsx';
import { ArrowRightIcon, MapPinIcon, PenIcon } from '../ui/Icons.jsx';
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

// Illustrated chai cup with a floating example story card. Pure CSS, no images.
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:150ms] lg:max-w-none" aria-hidden="true">
      <div className="relative aspect-square rounded-[2.5rem] bg-gradient-to-br from-chai-400 via-chai-500 to-brew-800 p-8 shadow-2xl shadow-chai-700/30">
        <div className="absolute inset-0 rounded-[2.5rem] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.25),transparent_55%)]" />

        {/* Steam */}
        <div className="absolute left-1/2 top-[30%] flex -translate-x-1/2 gap-5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block h-16 w-2.5 animate-steam rounded-full bg-cream-50/60 blur-[2px]"
              style={{ animationDelay: `${i * 0.6}s` }}
            />
          ))}
        </div>

        {/* Cup */}
        <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2">
          <div className="relative">
            <div className="h-36 w-44 rounded-b-[3.5rem] rounded-t-lg bg-cream-50 shadow-xl sm:h-44 sm:w-52">
              <div className="mx-3 mt-3 h-6 rounded-full bg-gradient-to-r from-chai-600 to-chai-400" />
              <p className="mt-8 text-center font-display text-lg font-semibold text-brew-800 sm:text-xl">Kadak</p>
            </div>
            <div className="absolute -right-9 top-8 h-16 w-12 rounded-r-full border-[10px] border-l-0 border-cream-50" />
          </div>
          <div className="mx-auto mt-2 h-3 w-56 rounded-full bg-brew-950/30 blur-sm" />
        </div>
      </div>

      {/* Floating story card */}
      <div className="absolute -bottom-6 -left-2 max-w-[15rem] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-brew-900/5 sm:-left-8">
        <p className="text-sm leading-snug text-brew-800">&ldquo;Cutting chai at the tapri fixed my Monday.&rdquo;</p>
        <p className="mt-2 flex items-center gap-1 text-xs font-medium text-brew-900/55">
          <MapPinIcon className="h-3.5 w-3.5" /> Mumbai
        </p>
      </div>
      <div className="absolute -right-2 top-8 rounded-2xl bg-brew-900 px-4 py-3 text-sm font-semibold text-chai-300 shadow-xl sm:-right-6">
        {CAMPAIGN_TAG}
      </div>
    </div>
  );
}

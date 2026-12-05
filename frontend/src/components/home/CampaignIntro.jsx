import { CAMPAIGN_TAG } from '../../utils/constants.js';
import { CupIcon, SparkleIcon, ShareIcon } from '../ui/Icons.jsx';

const HIGHLIGHTS = [
  { icon: CupIcon, title: 'Real moments', text: 'Not ads. Honest, everyday chai breaks from across India.' },
  { icon: SparkleIcon, title: 'Get featured', text: 'The best stories are featured on our campaign wall and socials.' },
  { icon: ShareIcon, title: 'Spread the warmth', text: 'Inspire someone to pause, pour a cup and breathe.' },
];

export default function CampaignIntro() {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-20 sm:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:gap-16 lg:px-8">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chai-600">About the campaign</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            India runs on chai breaks. Let&apos;s celebrate them.
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-brew-900/70">
            {CAMPAIGN_TAG} is Kadak Chai Co.&apos;s celebration of the small pause that holds our
            days together. Share yours in 300 characters or less, and we&apos;ll pour it into a
            growing collection of stories from every corner of the country.
          </p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-3 lg:col-span-3 lg:grid-cols-1 xl:grid-cols-3">
          {HIGHLIGHTS.map(({ icon: IconComponent, title, text }) => (
            <li
              key={title}
              className="rounded-2xl bg-cream-50 p-6 ring-1 ring-brew-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-chai-500/10 text-chai-600">
                <IconComponent className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-brew-900/65">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

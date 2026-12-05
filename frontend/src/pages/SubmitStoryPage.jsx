import StoryForm from '../components/submission/StoryForm.jsx';
import { CheckIcon } from '../components/ui/Icons.jsx';
import { CAMPAIGN_TAG, STORY_MAX_LENGTH } from '../utils/constants.js';

const TIPS = [
  'Be specific: where were you, and who was with you?',
  'Keep it real. Honest moments beat perfect writing.',
  `Stay within ${STORY_MAX_LENGTH} characters.`,
  'Only share your own story, and avoid personal details of others.',
];

export default function SubmitStoryPage() {
  return (
    <section className="relative overflow-hidden py-12 sm:py-16">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-chai-300/25 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-5 lg:gap-14 lg:px-8">
        <div className="animate-fade-up lg:col-span-2 lg:pt-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-chai-600">{CAMPAIGN_TAG}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Share your chai break</h1>
          <p className="mt-4 text-lg leading-relaxed text-brew-900/70">
            Tell us about the cup that made your day. Every story is reviewed by our team before it
            appears on the campaign wall.
          </p>

          <div className="mt-8 rounded-2xl bg-cream-100 p-6 ring-1 ring-chai-500/15">
            <h2 className="font-sans text-sm font-semibold uppercase tracking-wider text-brew-800">Tips for a great story</h2>
            <ul className="mt-4 space-y-3">
              {TIPS.map((tip) => (
                <li key={tip} className="flex gap-3 text-sm text-brew-900/75">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-chai-600" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="animate-fade-up rounded-3xl bg-white p-6 shadow-xl shadow-chai-700/5 ring-1 ring-brew-900/5 [animation-delay:100ms] sm:p-10 lg:col-span-3">
          <StoryForm />
        </div>
      </div>
    </section>
  );
}

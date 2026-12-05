import SectionHeading from '../ui/SectionHeading.jsx';
import { CupIcon, PenIcon, SparkleIcon } from '../ui/Icons.jsx';

const STEPS = [
  { icon: CupIcon, title: 'Take your chai break', text: 'Pour a cup, step away and notice the moment.' },
  { icon: PenIcon, title: 'Write your story', text: 'Tell us about it in 300 characters or less. Where, who, why it matters.' },
  { icon: SparkleIcon, title: 'Get reviewed & featured', text: 'Our team reviews every entry. Approved stories join the #MyChaiBreak wall.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps. One cup."
          subtitle="Sharing your chai break takes less time than brewing one."
        />

        <ol className="relative mt-14 grid gap-8 md:grid-cols-3">
          {/* Connecting line on desktop */}
          <div className="absolute left-0 right-0 top-8 hidden border-t-2 border-dashed border-chai-300/60 md:block" aria-hidden="true" />
          {STEPS.map(({ icon: IconComponent, title, text }, index) => (
            <li key={title} className="relative text-center">
              <div className="relative mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brew-900 text-chai-300 shadow-lg">
                <IconComponent className="h-7 w-7" />
                <span className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-chai-500 text-xs font-bold text-white ring-4 ring-cream-50">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-brew-900/65">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

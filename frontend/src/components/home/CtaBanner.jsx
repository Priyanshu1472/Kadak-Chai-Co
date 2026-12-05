import Button from '../ui/Button.jsx';
import { PenIcon } from '../ui/Icons.jsx';

export default function CtaBanner() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-brew-900 px-6 py-14 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-chai-500/30 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-chai-300/20 blur-3xl" aria-hidden="true" />
          <h2 className="relative text-3xl font-semibold tracking-tight text-cream-50 sm:text-4xl lg:text-5xl">
            Your chai break deserves an audience.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-lg text-cream-100/70">
            Pour it into 300 characters and be part of #MyChaiBreak.
          </p>
          <Button to="/submit" size="lg" className="relative mt-8">
            <PenIcon className="h-5 w-5" />
            Share your story
          </Button>
        </div>
      </div>
    </section>
  );
}

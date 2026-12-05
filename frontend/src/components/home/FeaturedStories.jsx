import SectionHeading from '../ui/SectionHeading.jsx';
import StoryCard from './StoryCard.jsx';
import { featuredStories } from '../../data/featuredStories.js';

export default function FeaturedStories() {
  return (
    <section id="stories" className="scroll-mt-20 bg-cream-100 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="From the wall"
          title="Chai breaks worth sharing"
          subtitle="A few of the moments that inspired #MyChaiBreak."
        />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredStories.map((item) => (
            <StoryCard key={item.id} {...item} />
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-brew-900/50">Example stories for illustration.</p>
      </div>
    </section>
  );
}

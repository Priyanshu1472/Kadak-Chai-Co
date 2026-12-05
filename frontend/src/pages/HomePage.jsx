import Hero from '../components/home/Hero.jsx';
import CampaignIntro from '../components/home/CampaignIntro.jsx';
import HowItWorks from '../components/home/HowItWorks.jsx';
import FeaturedStories from '../components/home/FeaturedStories.jsx';
import CtaBanner from '../components/home/CtaBanner.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <CampaignIntro />
      <HowItWorks />
      <FeaturedStories />
      <CtaBanner />
    </>
  );
}

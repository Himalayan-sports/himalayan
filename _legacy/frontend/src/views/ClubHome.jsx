import ClubHero from '@/components/hero/ClubHero';
import ClubIntroduction from '@/components/sections/ClubIntroduction';
import ClubSportsHighlights from '@/components/sections/ClubSportsHighlights';
import ClubUpcomingEvents from '@/components/sections/ClubUpcomingEvents';
import ClubGallerySection from '@/components/sections/ClubGallerySection';
import ClubCommunityCTA from '@/components/sections/ClubCommunityCTA';

export default function ClubHome() {
  return (
    <>
      <ClubHero />
      <ClubIntroduction />
      <ClubSportsHighlights />
      <ClubUpcomingEvents />
      <ClubGallerySection />
      <ClubCommunityCTA />
    </>
  );
}

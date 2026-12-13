import { clubSportsDefaults } from '@/config/defaults/clubSports';
import ClubSportCard from '@/components/cards/ClubSportCard';

export default function ClubSportsHighlights() {
  // Sort by priority; featured sports appear first regardless
  const sorted = [...clubSportsDefaults].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return a.priority - b.priority;
  });

  const featuredSport = sorted.find((s) => s.featured);
  const regularSports = sorted.filter((s) => !s.featured);

  return (
    <section className="py-16 px-4 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-primary mb-8 text-center">
        Our Sports
      </h2>
      {featuredSport && (
        <div className="mb-12">
          <ClubSportCard sport={featuredSport} variant="featured" />
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {regularSports.map((sport) => (
          <ClubSportCard key={sport.id} sport={sport} variant="regular" />
        ))}
      </div>
    </section>
  );
}

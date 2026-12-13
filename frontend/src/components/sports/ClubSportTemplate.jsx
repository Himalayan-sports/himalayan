import { clubCoachesDefaults } from '@/config/defaults/clubCoaches';
import { clubEventsDefaults } from '@/config/defaults/clubEvents';
import { clubGalleryDefaults } from '@/config/defaults/clubGallery';
import ClubUpcomingEvents from '@/components/sections/ClubUpcomingEvents';

/**
 * @param {{ sport: import('@/types/contentTypes').SportData }} props
 */
export default function ClubSportTemplate({ sport }) {
  const coaches = clubCoachesDefaults.filter((c) => c.sportId === sport.id);
  const events = clubEventsDefaults.filter((e) => e.sportId === sport.id);
  const gallery = clubGalleryDefaults.filter((g) => g.sportId === sport.id);

  return (
    <>
      {/* Banner */}
      <section className="relative h-64 bg-gray-800 overflow-hidden">
        <img
          src={sport.image}
          alt={sport.name}
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-lg">
            {sport.name}
          </h1>
        </div>
      </section>

      {/* About */}
      <section className="py-12 px-4 max-w-4xl mx-auto text-center">
        <p className="text-lg text-gray-700">{sport.description}</p>
      </section>

      {/* Coaches (if any) */}
      {coaches.length > 0 && (
        <section className="py-12 px-4 bg-gray-50">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-8 text-center">
              Coaches
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {coaches.map((coach) => (
                <div
                  key={coach.id}
                  className="bg-white rounded-lg shadow-sm p-6 text-center"
                >
                  <img
                    src={coach.image}
                    alt={coach.name}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
                  />
                  <h3 className="font-semibold text-lg">{coach.name}</h3>
                  <p className="text-sm text-gray-500 mb-2">{coach.role}</p>
                  <p className="text-sm text-gray-600">{coach.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Schedule Preview – just a placeholder for now, could show events */}
      <section className="py-12 px-4 max-w-5xl mx-auto">
        <h2 className="text-3xl font-bold text-primary mb-8 text-center">
          Schedule
        </h2>
        {events.length > 0 ? (
          <ul className="space-y-4">
            {events.slice(0, 3).map((event) => (
              <li
                key={event.id}
                className="flex justify-between items-center border-b pb-2"
              >
                <span className="font-medium">{event.title}</span>
                <span className="text-sm text-gray-500">
                  {new Date(event.date).toLocaleDateString('en-GB')} –{' '}
                  {event.location}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 text-center">No upcoming events for this sport.</p>
        )}
      </section>

      {/* Gallery Preview */}
      {gallery.length > 0 && (
        <section className="py-12 px-4 bg-gray-50">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-primary mb-8 text-center">
              Gallery
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {gallery.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="aspect-square rounded-lg overflow-hidden shadow-sm"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events across the whole club */}
      <ClubUpcomingEvents />
    </>
  );
}

import { clubEventsDefaults } from '@/config/defaults/clubEvents';

export default function ClubUpcomingEvents() {
  // Show only the next 3 events
  const upcoming = [...clubEventsDefaults]
    .filter((ev) => new Date(ev.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  if (upcoming.length === 0) return null;

  return (
    <section className="py-16 px-4 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-primary mb-8 text-center">
          Upcoming Events
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcoming.map((event) => (
            <div
              key={event.id}
              className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-6"
            >
              <p className="text-sm text-gray-500 mb-1">
                {new Date(event.date).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">{event.title}</h3>
              <p className="text-sm text-gray-600 mb-2">{event.location}</p>
              <p className="text-sm text-gray-500">{event.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

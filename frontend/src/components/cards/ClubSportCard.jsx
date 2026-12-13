import Link from 'next/link';

/**
 * @param {{ sport: import('@/types/contentTypes').SportData, variant: 'featured'|'regular' }} props
 */
export default function ClubSportCard({ sport, variant }) {
  if (variant === 'featured') {
    return (
      <div className="relative rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 group">
        <img
          src={sport.image}
          alt={sport.name}
          className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-6 flex flex-col justify-end text-white">
          <h3 className="text-2xl font-bold mb-2">{sport.name}</h3>
          <p className="text-sm mb-4">{sport.shortDescription}</p>
          <Link
            href={`/sports/${sport.slug}`}
            className="inline-block bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-6 rounded-full transition-colors w-fit"
          >
            Learn More
          </Link>
        </div>
      </div>
    );
  }

  // regular card
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 overflow-hidden">
      <div className="h-40 bg-gray-200 flex items-center justify-center">
        <img
          src={sport.icon}
          alt=""
          className="h-16 w-16 object-contain opacity-60"
        />
      </div>
      <div className="p-4">
        <h3 className="text-xl font-semibold text-gray-800 mb-1">{sport.name}</h3>
        <p className="text-sm text-gray-600 mb-3">{sport.shortDescription}</p>
        <Link
          href={`/sports/${sport.slug}`}
          className="text-blue-600 hover:text-blue-800 font-medium text-sm"
        >
          Discover →
        </Link>
      </div>
    </div>
  );
}

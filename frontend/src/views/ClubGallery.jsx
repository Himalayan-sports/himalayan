import { clubGalleryDefaults } from '@/config/defaults/clubGallery';

export default function ClubGallery() {
  return (
    <div className="py-16 px-4 max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-primary text-center mb-10">Gallery</h1>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {clubGalleryDefaults.map((item) => (
          <div
            key={item.id}
            className="aspect-square rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

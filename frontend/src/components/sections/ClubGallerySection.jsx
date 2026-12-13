import Link from 'next/link';
import { clubGalleryDefaults } from '@/config/defaults/clubGallery';

export default function ClubGallerySection() {
  // Show first 6 images
  const previewItems = clubGalleryDefaults.slice(0, 6);

  return (
    <section className="py-16 px-4 max-w-7xl mx-auto">
      <h2 className="text-3xl font-bold text-primary mb-8 text-center">
        Gallery
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {previewItems.map((item) => (
          <div
            key={item.id}
            className="aspect-square rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
      <div className="text-center mt-8">
        <Link
          href="/gallery"
          className="inline-block border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white font-semibold py-2 px-8 rounded-full transition-colors"
        >
          View Full Gallery
        </Link>
      </div>
    </section>
  );
}

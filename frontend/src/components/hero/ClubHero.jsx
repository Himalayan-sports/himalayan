'use client';
import Link from 'next/link';
import { useClubConfig } from '@/context/ClubContext';
import ClubGalleryPreview from './ClubGalleryPreview';

export default function ClubHero() {
  const config = useClubConfig();
  const { hero } = config;

  return (
    <section className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white">
      <h1 className="text-4xl md:text-5xl font-extrabold text-primary mb-4">
        {hero.welcomeText}
      </h1>
      <p className="max-w-2xl text-lg text-gray-700 mb-8">
        {hero.intro}
      </p>
      <Link
        href="/signup"
        className="inline-block bg-primary text-white font-semibold py-3 px-8 rounded-full hover:bg-red-700 transition-colors"
      >
        {hero.ctaLabel}
      </Link>
      <div className="mt-12">
        <ClubGalleryPreview />
      </div>
    </section>
  );
}

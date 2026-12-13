'use client';
import { useClubConfig } from '@/context/ClubContext';

export default function ClubIntroduction() {
  const config = useClubConfig();
  const { community } = config;

  if (!community) return null;

  return (
    <section className="py-16 px-4 bg-gray-50">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
          {community.introductionTitle}
        </h2>
        <p className="text-lg text-gray-700 mb-4 max-w-2xl mx-auto">
          {community.introductionText}
        </p>
        <p className="text-gray-500 text-sm">
          {community.introductionSubtext}
        </p>
      </div>
    </section>
  );
}

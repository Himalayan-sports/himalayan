'use client';
import Link from 'next/link';
import { useClubConfig } from '@/context/ClubContext';

export default function ClubCommunityCTA() {
  const config = useClubConfig();
  const cta = config.communityCTA;

  if (!cta) return null;

  return (
    <section className="py-16 px-4 bg-primary text-white text-center">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">{cta.title}</h2>
        <p className="text-lg mb-8 opacity-90">{cta.text}</p>
        <Link
          href="/signup"
          className="inline-block bg-white text-primary font-semibold py-3 px-10 rounded-full hover:bg-gray-100 transition-colors"
        >
          {cta.buttonLabel}
        </Link>
      </div>
    </section>
  );
}

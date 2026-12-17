'use client';

import Link from 'next/link';
import { useClubConfig } from '@/context/ClubContext';
import { clubSports } from '@/config/clubSports';

export default function ClubNavbar() {
  const config = useClubConfig();
  const { clubName, logoUrl, navigation } = config;

  // Build sports links if showSports is true
  const sportLinks = navigation.showSports
    ? clubSports.map((sport) => ({
        label: sport.name,
        href: `/sports/${sport.slug}`,
      }))
    : [];

  const allLinks = [...navigation.mainLinks, ...sportLinks];

  return (
    <header className="hidden md:block border-b border-gray-200 bg-white">
      <nav className="max-w-7xl mx-auto flex items-center justify-between p-4">
        <Link href="/" className="flex items-center gap-2">
          <img src={logoUrl} alt={clubName} className="h-10 w-10 object-contain" />
          <span className="text-xl font-bold text-primary">{clubName}</span>
        </Link>
        <ul className="flex gap-6">
          {allLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-gray-700 hover:text-primary transition-colors font-medium"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

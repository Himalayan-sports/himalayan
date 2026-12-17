'use client';

import Link from 'next/link';

export default function ClubMobileBottomNav() {
  // For mobile we show a simplified set: Home, Sports, Gallery, Login.
  // The "Sports" entry will expand into a sheet once more sports are configurable.
  const mobileLinks = [
    { label: 'Home', href: '/' },
    { label: 'Sports', href: '/sports/football' },
    { label: 'Gallery', href: '/gallery' },
    { label: 'Login', href: '/login' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <nav className="flex justify-around items-center h-16">
        {mobileLinks.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="flex flex-col items-center text-gray-600 hover:text-primary"
          >
            <span className="text-xs">{link.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

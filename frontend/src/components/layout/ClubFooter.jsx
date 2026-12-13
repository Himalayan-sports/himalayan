'use client';

import { useClubConfig } from '@/context/ClubContext';

export default function ClubFooter() {
  const config = useClubConfig();
  const { footer } = config;

  return (
    <footer className="bg-gray-100 border-t border-gray-200 py-8 px-4">
      <div className="max-w-7xl mx-auto text-center text-gray-600 text-sm">
        <div dangerouslySetInnerHTML={{ __html: footer.html }} />
        <div className="mt-4 space-x-4">
          <span className="text-gray-400">Contact (placeholder)</span>
          <span className="text-gray-400">Social (placeholder)</span>
        </div>
      </div>
    </footer>
  );
}

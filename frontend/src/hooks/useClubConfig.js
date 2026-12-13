'use client';

// Re-exports the context hook under the name the rest of the app (and the
// hooks/ folder convention) expects. src/context/ClubContext.jsx owns the
// actual provider + static defaults; this hook is the intended import path
// for components that just need the config.
export { useClubConfig } from '@/context/ClubContext';

'use client';

import React, { createContext, useContext, useMemo } from 'react';
import { clubDefaults } from '../config/clubConfig';

const ClubContext = createContext(clubDefaults);

export function ClubProvider({ children }) {
  const config = useMemo(() => clubDefaults, []);

  return <ClubContext.Provider value={config}>{children}</ClubContext.Provider>;
}

export function useClubConfig() {
  const context = useContext(ClubContext);
  if (!context) {
    throw new Error('useClubConfig must be used within a ClubProvider');
  }
  return context;
}

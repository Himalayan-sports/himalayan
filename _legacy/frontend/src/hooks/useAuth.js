'use client';

import { useAuthContext } from '@/context/AuthContext';

/**
 * Convenience re-export so components can `import { useAuth } from '@/hooks/useAuth'`
 * without reaching into the context module directly.
 */
export function useAuth() {
  return useAuthContext();
}

'use client';

import { useAuthContext } from '@/context/AuthContext';
import { UserRole } from '@/types/userTypes';

const ROLE_RANK = {
  [UserRole.VISITOR]: 0,
  [UserRole.MEMBER]: 1,
  [UserRole.COACH]: 2,
  [UserRole.ADMIN]: 3,
};

/**
 * @param {keyof typeof UserRole} [minimumRole] if given, `hasAccess` checks
 *   the current user meets at least this role rank instead of an exact match.
 */
export function useRole(minimumRole) {
  const { role } = useAuthContext();

  const hasAccess = minimumRole ? ROLE_RANK[role] >= ROLE_RANK[minimumRole] : true;

  return { role, hasAccess, isAdmin: role === UserRole.ADMIN, isCoach: role === UserRole.COACH };
}

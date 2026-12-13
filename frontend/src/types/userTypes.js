// src/types/userTypes.js

export const UserRole = Object.freeze({
  VISITOR: 'VISITOR',
  MEMBER: 'MEMBER',
  COACH: 'COACH',
  ADMIN: 'ADMIN',
});

export const UserStatus = Object.freeze({
  PENDING: 'PENDING',
  ACTIVE: 'ACTIVE',
  SUSPENDED: 'SUSPENDED',
});

/**
 * @typedef {Object} ClubUser
 * @property {string} id
 * @property {string} email
 * @property {keyof typeof UserRole} role
 * @property {keyof typeof UserStatus} status
 */

export {};

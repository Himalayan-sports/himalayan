// Base URL of the backend API (see backend/README.md). Falls back to the
// local dev server so the app still works before .env.local is created.
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

export const AUTH_TOKEN_STORAGE_KEY = 'club_auth_token';

export const ROUTES = {
  home: '/',
  gallery: '/gallery',
  login: '/login',
  signup: '/signup',
  sport: (slug) => `/sports/${slug}`,
};

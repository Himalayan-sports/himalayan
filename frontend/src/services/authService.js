import { apiFetch } from './apiClient';
import { AUTH_TOKEN_STORAGE_KEY } from '@/utils/constants';

function persistToken(token) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // storage unavailable (private mode, etc.) — auth just won't persist
  }
}

function clearToken() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export const authService = {
  async register(email, password) {
    const data = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistToken(data.token);
    return data.user;
  },

  async login(email, password) {
    const data = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    persistToken(data.token);
    return data.user;
  },

  logout() {
    clearToken();
  },

  async getCurrentUser() {
    try {
      const data = await apiFetch('/auth/me');
      return data.user;
    } catch {
      return null;
    }
  },
};

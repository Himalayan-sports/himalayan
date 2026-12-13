import { API_URL, AUTH_TOKEN_STORAGE_KEY } from '@/utils/constants';

function getToken() {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Thin fetch wrapper shared by every service module: builds the URL,
 * attaches the auth token when present, and throws with the backend's
 * error message on non-2xx responses.
 * @param {string} path e.g. "/sports"
 * @param {RequestInit} [options]
 */
export async function apiFetch(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const body = isJson ? await res.json() : null;

  if (!res.ok) {
    throw new Error(body?.error || `Request failed: ${res.status} ${res.statusText}`);
  }

  return body;
}

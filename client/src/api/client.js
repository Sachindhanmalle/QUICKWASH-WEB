/**
 * API base URL: Vite env or dev proxy path /api
 * In development, vite.config.js proxies /api → http://localhost:5000
 */
const RAW = import.meta.env.VITE_API_URL || '';
export const API_BASE = RAW || (import.meta.env.DEV ? '/api' : 'http://localhost:5000');

/**
 * Attach JWT from localStorage for authenticated requests.
 */
export function getAuthHeaders() {
  const token = localStorage.getItem('qw_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeaders(),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || res.statusText || 'Request failed');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

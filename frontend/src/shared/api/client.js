const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const SESSION_KEY = 'ipc-sales-session';

export function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function writeSession(session) {
  if (session) sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else sessionStorage.removeItem(SESSION_KEY);
}

async function send(path, options = {}, token = readSession()?.accessToken) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || payload.message || 'Something went wrong. Please try again.');
    error.status = response.status;
    throw error;
  }
  return payload;
}

export async function api(path, options = {}) {
  try {
    return await send(path, options);
  } catch (error) {
    const session = readSession();
    if (error.status !== 401 || !session?.refreshToken || path === '/auth/refresh-token') throw error;
    try {
      const refreshed = await send('/auth/refresh-token', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: session.refreshToken }),
      }, null);
      writeSession(refreshed);
      return await send(path, options, refreshed.accessToken);
    } catch (refreshError) {
      writeSession(null);
      window.dispatchEvent(new Event('ipc-session-expired'));
      throw refreshError;
    }
  }
}

export const request = (path, method = 'GET', body, extra = {}) => api(path, {
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  ...extra,
});
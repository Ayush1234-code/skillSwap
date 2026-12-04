import { getAuthToken } from '../utils/auth.js';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json.data;
}

const qs = (params = {}) => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') search.set(key, value);
  });
  const raw = search.toString();
  return raw ? `?${raw}` : '';
};

export const fetchSessions = (params = {}) => request(`/api/sessions${qs(params)}`);

export const fetchSession = (id) => request(`/api/sessions/${id}`);

export const createSession = (payload) =>
  request('/api/sessions', { method: 'POST', body: JSON.stringify(payload) });

export const updateSession = (id, payload) =>
  request(`/api/sessions/${id}`, { method: 'PATCH', body: JSON.stringify(payload) });

export const retrySessionMeeting = (id) =>
  request(`/api/sessions/${id}/meeting`, { method: 'POST', body: JSON.stringify({}) });

export const deleteSession = (id) => request(`/api/sessions/${id}`, { method: 'DELETE' });

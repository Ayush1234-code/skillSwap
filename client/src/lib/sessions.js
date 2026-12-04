import { request } from './api.js';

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

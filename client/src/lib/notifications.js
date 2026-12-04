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

export const fetchNotifications = async (limit = 30) => {
  const token = getAuthToken();
  const res = await fetch(`${API_URL}/api/notifications?limit=${limit}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(json.message || `Request failed (${res.status})`);
  }
  return json;
};

export const markNotificationRead = (id) => request(`/api/notifications/${id}/read`, { method: 'PUT' });

export const markAllNotificationsRead = () => request('/api/notifications/read-all', { method: 'PUT' });

export const sendConnectRequest = (userId) =>
  request('/api/notifications/connect', { method: 'POST', body: JSON.stringify({ userId }) });
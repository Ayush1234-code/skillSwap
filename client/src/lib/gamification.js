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

export const fetchMyGamification = () => request('/api/gamification/me');

export const fetchLeaderboard = (limit = 10) =>
  request(`/api/gamification/leaderboard${limit ? `?limit=${limit}` : ''}`);

export const completeGoal = (goalKey, label) =>
  request('/api/gamification/complete-goal', {
    method: 'POST',
    body: JSON.stringify({ goalKey, label }),
  });

export default request;
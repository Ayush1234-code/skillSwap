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

export const fetchMyVerifications = (params = {}) => {
  const search = new URLSearchParams();
  if (params.skill) search.set('skill', params.skill);
  const raw = search.toString();
  return request(`/api/verifications/me${raw ? `?${raw}` : ''}`);
};

export const fetchMyBadges = () => request('/api/verifications/me/badges');

export const fetchUserVerifications = (userId) => request(`/api/verifications/user/${userId}`);

export const fetchVerification = (id) => request(`/api/verifications/${id}`);

export const startVerification = ({ skill, claimedLevel }) =>
  request('/api/verifications/start', {
    method: 'POST',
    body: JSON.stringify({ skill, claimedLevel }),
  });

export const submitVerification = (id, answers) =>
  request(`/api/verifications/${id}/submit`, {
    method: 'POST',
    body: JSON.stringify({ answers }),
  });

export default request;
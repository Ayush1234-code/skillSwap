import { getAuthToken } from '../utils/auth.js';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request(path, options = {}) {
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
    throw new ApiError(json.message || `Request failed (${res.status})`, res.status);
  }
  return json.data;
}

export const signup = (payload) =>
  request('/api/auth/signup', { method: 'POST', body: JSON.stringify(payload) });

export const login = (credentials) =>
  request('/api/auth/login', { method: 'POST', body: JSON.stringify(credentials) });

export const requestPasswordReset = (email) =>
  request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });

export const resetPassword = (token, payload) =>
  request(`/api/auth/reset-password/${encodeURIComponent(token)}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });

export const fetchMe = () => request('/api/auth/me');

export const saveOnboarding = (payload) =>
  request('/api/auth/onboarding', { method: 'PUT', body: JSON.stringify(payload) });

export default request;

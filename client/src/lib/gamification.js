import { request } from './api.js';

export const fetchMyGamification = () => request('/api/gamification/me');

export const fetchLeaderboard = (limit = 10) =>
  request(`/api/gamification/leaderboard${limit ? `?limit=${limit}` : ''}`);

export const completeGoal = (goalKey, label) =>
  request('/api/gamification/complete-goal', {
    method: 'POST',
    body: JSON.stringify({ goalKey, label }),
  });


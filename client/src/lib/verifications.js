import { request } from './api.js';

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


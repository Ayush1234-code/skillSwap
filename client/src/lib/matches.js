import { requestJson } from './api.js';

export const fetchMatches = (limit = 50) => requestJson(`/api/matches?limit=${limit}`);

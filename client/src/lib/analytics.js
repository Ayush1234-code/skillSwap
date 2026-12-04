import { request } from './api.js';

export const fetchAnalyticsSummary = () => request('/api/analytics/summary');


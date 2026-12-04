import { request } from './api.js';

export const fetchDashboard = () => request('/api/dashboard');

export const fetchDashboardShell = () => request('/api/dashboard/shell');


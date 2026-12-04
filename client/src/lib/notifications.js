import { request, requestJson } from './api.js';

export const fetchNotifications = (limit = 30) => requestJson(`/api/notifications?limit=${limit}`);

export const markNotificationRead = (id) => request(`/api/notifications/${id}/read`, { method: 'PUT' });

export const markAllNotificationsRead = () => request('/api/notifications/read-all', { method: 'PUT' });

export const sendConnectRequest = (userId) =>
  request('/api/notifications/connect', { method: 'POST', body: JSON.stringify({ userId }) });

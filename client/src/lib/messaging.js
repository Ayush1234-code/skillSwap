import { request } from './api.js';

export const fetchConversations = () => request('/api/messages/conversations');

export const fetchMessages = (userId, limit = 200) => request(`/api/messages/${userId}?limit=${limit}`);

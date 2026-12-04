import { request } from './api.js';

export const fetchPublicUser = (id) => request(`/api/users/${id}`);

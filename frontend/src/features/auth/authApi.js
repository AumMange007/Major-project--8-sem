import { api } from '../../services/api.js';

// Each function resolves with the user object from { success, message, data: { user } }.
const toUser = (res) => res.data.data.user;

export const registerRequest = (formData) => api.post('/auth/register', formData).then(toUser);
export const loginRequest = (credentials) => api.post('/auth/login', credentials).then(toUser);
export const adminLoginRequest = (credentials) => api.post('/auth/admin/login', credentials).then(toUser);
export const logoutRequest = () => api.post('/auth/logout');
export const fetchCurrentUser = () => api.get('/auth/me').then(toUser);

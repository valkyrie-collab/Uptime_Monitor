import axios from 'axios';
const api = axios.create({ baseURL: '/api' });

export const getMonitors = () => api.get('/monitors').then(r => r.data);
export const getMonitor = (id) => api.get(`/monitors/${id}`).then(r => r.data);
export const createMonitor = (data) => api.post('/monitors', data).then(r => r.data);
export const updateMonitor = (id, data) => api.put(`/monitors/${id}`, data).then(r => r.data);
export const deleteMonitor = (id) => api.delete(`/monitors/${id}`);
export const toggleMonitor = (id) => api.patch(`/monitors/${id}/toggle`).then(r => r.data);
export const checkNow = (id) => api.post(`/monitors/${id}/check`).then(r => r.data);
export const getChecks = (id, limit = 50) => api.get(`/monitors/${id}/checks`, { params: { limit } }).then(r => r.data);
export const getStats = (id) => api.get(`/monitors/${id}/stats`).then(r => r.data);
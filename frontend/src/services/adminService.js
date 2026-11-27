import { api } from './api.js';

// ── Legacy ────────────────────────────────────────────────────────────────────
export const fetchAdminOverview = () => api.get('/admin/overview').then((r) => r.data.data);

// ── Dashboard stats ───────────────────────────────────────────────────────────
export const fetchAdminStats = () => api.get('/admin/stats').then((r) => r.data.data);

// ── Listings management ───────────────────────────────────────────────────────
export const fetchAdminListings = ({ page = 1, limit = 20 } = {}) =>
  api.get('/admin/listings', { params: { page, limit } }).then((r) => r.data.data);

export const hideAdminListing = (id) =>
  api.patch(`/admin/listings/${id}/hide`).then((r) => r.data.data);

export const unhideAdminListing = (id) =>
  api.patch(`/admin/listings/${id}/unhide`).then((r) => r.data.data);

// ── Users management ─────────────────────────────────────────────────────────
export const fetchAdminUsers = ({ page = 1, limit = 20 } = {}) =>
  api.get('/admin/users', { params: { page, limit } }).then((r) => r.data.data);

export const suspendAdminUser = (id) =>
  api.patch(`/admin/users/${id}/suspend`).then((r) => r.data.data);

export const reactivateAdminUser = (id) =>
  api.patch(`/admin/users/${id}/reactivate`).then((r) => r.data.data);

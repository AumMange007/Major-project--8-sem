/**
 * Listing API — all calls go through the shared Axios instance so cookies are
 * sent automatically and 401s are intercepted by AuthProvider.
 */
import { api } from './api.js';

const toData = (res) => res.data.data;

/** GET /listings — public, supports keyword/category/locality/price/sort/page */
export const getListings = (params = {}) =>
  api.get('/listings', { params }).then(toData);

/** GET /listings/my-listings — auth required */
export const getMyListings = (params = {}) =>
  api.get('/listings/my-listings', { params }).then(toData);

/** GET /listings/:id — public (active only) or owner/admin (any status) */
export const getListing = (id) =>
  api.get(`/listings/${id}`).then((res) => res.data.data.listing);

/** POST /listings — auth required */
export const createListing = (body) =>
  api.post('/listings', body).then((res) => res.data.data.listing);

/** PUT /listings/:id — auth + ownership */
export const updateListing = (id, body) =>
  api.put(`/listings/${id}`, body).then((res) => res.data.data.listing);

/** DELETE /listings/:id — auth + ownership */
export const deleteListing = (id) => api.delete(`/listings/${id}`);

/** POST /listings/:id/images — multipart, auth + ownership */
export const uploadImages = (id, formData) =>
  api
    .post(`/listings/${id}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((res) => res.data.data.images);

/** DELETE /listings/:id/images/:imageId — auth + ownership */
export const deleteImage = (id, imageId) =>
  api.delete(`/listings/${id}/images/${imageId}`);

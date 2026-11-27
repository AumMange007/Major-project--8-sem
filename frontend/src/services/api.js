/**
 * Single Axios instance for the whole app.
 * `withCredentials` makes the browser send/receive the HTTP-only auth cookie.
 * No token is ever read or stored in JavaScript.
 */
import axios from 'axios';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
export const API_ORIGIN = new URL(API_BASE_URL).origin;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
});

/** Turns any Axios error into a message that is safe to show to the user. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
  if (error?.request) return 'Cannot reach the server. Check your connection and try again.';
  return fallback;
}

/** Maps the API's `errors: [{ field, message }]` list to `{ field: message }`. */
export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return Object.fromEntries(list.map((item) => [item.field, item.message]));
}

/** Uploaded files are served by the API, e.g. "/uploads/profiles/abc.png". */
export function assetUrl(path) {
  if (!path) return null;
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
}

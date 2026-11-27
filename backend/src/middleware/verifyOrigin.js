import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Extra CSRF defence for cookie auth: browsers always send an Origin header on
 * cross-site POST/PUT/PATCH/DELETE. If it is present and not on our allow-list,
 * reject before any handler runs. Non-browser clients (curl, Postman, tests)
 * send no Origin and are unaffected.
 */
export function verifyOrigin(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.get('origin');
  if (origin && !env.clientOrigins.includes(origin)) {
    return next(new AppError('Origin not allowed', 403, 'ORIGIN_NOT_ALLOWED'));
  }
  return next();
}

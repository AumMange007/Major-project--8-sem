import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const common = {
  windowMs: env.AUTH_RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT_MAX,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (_req, _res, next) =>
    next(new AppError('Too many attempts. Please wait a few minutes and try again.', 429, 'RATE_LIMITED')),
};

/**
 * In test mode the limiter middleware must still exist in the chain
 * (we do not rip it out of the routes) but it must never fire — tests
 * register/login many times from the same IP within seconds.
 *
 * skip: () => true tells express-rate-limit to count nothing and allow every
 * request, so the production handler / window / limit config is never reached.
 *
 * Production and development are unaffected: skip is only set when isTest.
 */
const testOverride = env.isTest ? { skip: () => true } : {};

// Only FAILED logins count, so normal users are never locked out by successful use.
export const loginLimiter = rateLimit({ ...common, ...testOverride, skipSuccessfulRequests: true });

// Every registration attempt counts (limits mass account creation from one IP).
export const registerLimiter = rateLimit({ ...common, ...testOverride });

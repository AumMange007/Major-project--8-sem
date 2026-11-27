/**
 * JWT + cookie helpers. The token lives ONLY in an HTTP-only cookie, so
 * JavaScript in the browser can never read it (protects against XSS theft).
 */
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'serveease_token';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// The token only carries the user id (as `sub`). Role is always re-read from
// the database, so demoting/removing a user takes effect immediately.
export function signToken(userId) {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: String(userId),
    expiresIn: `${env.JWT_EXPIRES_IN_DAYS}d`,
    algorithm: 'HS256',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

const baseCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProd, // HTTPS-only in production; localhost development uses plain HTTP
  sameSite: env.COOKIE_SAME_SITE,
  path: '/',
});

export function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: env.JWT_EXPIRES_IN_DAYS * ONE_DAY_MS,
  });
}

export function clearAuthCookie(res) {
  // Options must match those used when the cookie was set, or the browser keeps it.
  res.clearCookie(AUTH_COOKIE_NAME, baseCookieOptions());
}

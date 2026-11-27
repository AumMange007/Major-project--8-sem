import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { AUTH_COOKIE_NAME, verifyToken } from '../utils/token.js';

/** Requires a valid session cookie and attaches the fresh user document to req.user. */
export async function protect(req, _res, next) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token) throw new AppError('Authentication required', 401, 'UNAUTHENTICATED');

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError('Your session is invalid or has expired. Please log in again.', 401, 'UNAUTHENTICATED');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError('Account no longer exists', 401, 'UNAUTHENTICATED');

  if (user.suspended) {
    throw new AppError('Your account is suspended', 403, 'FORBIDDEN');
  }

  req.user = user;
  next();
}

/** Use AFTER protect(). Example: router.use(protect, authorize('admin')) */
export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new AppError('You do not have permission to do this', 403, 'FORBIDDEN');
    }
    next();
  };

import { ROLES } from '../models/User.js';
import { authenticate, registerUser } from '../services/auth.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signToken } from '../utils/token.js';

function startSession(res, user) {
  setAuthCookie(res, signToken(user.id));
}

export async function register(req, res) {
  const user = await registerUser(req.body, req.file);
  startSession(res, user); // new users are signed in immediately
  return sendSuccess(res, { status: 201, message: 'Account created successfully', data: { user } });
}

export async function login(req, res) {
  const user = await authenticate(req.body);
  startSession(res, user);
  return sendSuccess(res, { message: 'Logged in successfully', data: { user } });
}

// Same mechanism as login, but only accounts with role "admin" can succeed.
export async function adminLogin(req, res) {
  const user = await authenticate(req.body, { requiredRole: ROLES.ADMIN });
  startSession(res, user);
  return sendSuccess(res, { message: 'Admin logged in successfully', data: { user } });
}

// Idempotent and public: clearing a cookie that does not exist is harmless.
export function logout(_req, res) {
  clearAuthCookie(res);
  return sendSuccess(res, { message: 'Logged out successfully' });
}

export function me(req, res) {
  return sendSuccess(res, { data: { user: req.user } });
}

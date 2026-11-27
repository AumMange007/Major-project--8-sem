/**
 * Authentication business logic, kept out of controllers so it can be
 * reused (e.g. by the admin seed script) and tested in isolation.
 */
import bcrypt from 'bcrypt';
import { env } from '../config/env.js';
import { PROFILE_URL_PREFIX } from '../middleware/upload.js';
import { ROLES, User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';

// Compared against when the email is unknown, so "no such user" and
// "wrong password" take about the same time (prevents user enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync('serveease-dummy-password', env.BCRYPT_ROUNDS);

export async function registerUser({ name, email, phone, password }, file) {
  if (await User.exists({ email })) {
    throw new AppError('An account with this email already exists', 409, 'DUPLICATE');
  }
  // `role` is deliberately NOT read from input: new public accounts are always "user".
  return User.create({
    name,
    email,
    phone,
    password,
    role: ROLES.USER,
    profileImage: file ? `${PROFILE_URL_PREFIX}/${file.filename}` : null,
  });
}

export async function authenticate({ email, password }, { requiredRole } = {}) {
  const user = await User.findOne({ email }).select('+password');
  const passwordOk = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);

  // One generic message for every failure: never reveal which part was wrong.
  if (!user || !passwordOk || (requiredRole && user.role !== requiredRole)) {
    throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }
  return user;
}

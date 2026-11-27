// Client-side checks mirror the backend rules (backend/src/validators/auth.validator.js)
// for fast feedback. The server remains the source of truth.

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+91|91|0)?[6-9]\d{9}$/;

export function validatePhoto(file) {
  if (!file) return null;
  if (!PHOTO_TYPES.includes(file.type)) return 'Use a JPEG, PNG or WebP image';
  if (file.size > PHOTO_MAX_BYTES) return 'Photo must be 2 MB or smaller';
  return null;
}

export function validateRegister(values, photo) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = 'Enter your full name';
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (!PHONE_RE.test(values.phone.replace(/[\s-]/g, ''))) errors.phone = 'Enter a valid 10-digit Indian mobile number';

  if (values.password.length < 8) errors.password = 'Use at least 8 characters';
  else if (values.password.length > 64) errors.password = 'Use at most 64 characters';
  else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = 'Include at least one letter and one number';
  }

  if (!values.confirmPassword) errors.confirmPassword = 'Re-enter your password';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Passwords do not match';

  const photoError = validatePhoto(photo);
  if (photoError) errors.profileImage = photoError;
  return errors;
}

export function validateLogin(values) {
  const errors = {};
  if (!EMAIL_RE.test(values.email.trim())) errors.email = 'Enter a valid email address';
  if (!values.password) errors.password = 'Enter your password';
  return errors;
}

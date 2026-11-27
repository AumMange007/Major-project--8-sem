import { z } from 'zod';

// Accepts 9876543210, +91 98765 43210, 09876543210, 91-9876543210 -> stores +919876543210
const phone = z
  .string({ error: 'Phone number is required' })
  .trim()
  .transform((value) => value.replace(/[\s-]/g, ''))
  .pipe(z.string().regex(/^(\+91|91|0)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'))
  .transform((value) => `+91${value.slice(-10)}`);

const email = z
  .string({ error: 'Email is required' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Enter a valid email address').max(254));

// 72 bytes is bcrypt's hard limit; 64 characters stays safely below it.
const password = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(64, 'Password must be at most 64 characters')
  .regex(/[A-Za-z]/, 'Password must include at least one letter')
  .regex(/\d/, 'Password must include at least one number');

/**
 * Only these four fields are accepted. Anything else in the body
 * (role, id, isAdmin, ...) is silently dropped by Zod, so users can never
 * choose their own role or ownership through the request.
 */
export const registerSchema = z.object({
  name: z.string({ error: 'Name is required' }).trim().min(2, 'Name must be at least 2 characters').max(80),
  email,
  phone,
  password,
});

// Login does not re-apply the password policy: it only needs a non-empty string.
// z.string() also rejects objects such as { "$gt": "" } (NoSQL injection).
export const loginSchema = z.object({
  email,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required').max(128),
});

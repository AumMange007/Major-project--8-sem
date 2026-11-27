import { AppError } from '../utils/AppError.js';

/**
 * Validates + sanitises req.query with a Zod schema.
 *
 * Express 5 makes req.query a read-only getter, so we cannot reassign it.
 * Instead, the parsed (and coerced) result is stored on req.validatedQuery,
 * which controllers must read instead of req.query.
 *
 * Mirrors validate.js which does the same for req.body (body is writable).
 */
export const validateQuery = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.query ?? {});
  if (!result.success) {
    const seen = new Set();
    const errors = [];
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || 'query';
      if (seen.has(field)) continue;
      seen.add(field);
      errors.push({ field, message: issue.message });
    }
    return next(new AppError('Invalid query parameters', 422, 'VALIDATION_ERROR', errors));
  }
  // Store on a writable property; controllers consume req.validatedQuery.
  req.validatedQuery = result.data;
  return next();
};

import { AppError } from '../utils/AppError.js';

/** Validates + sanitises req.body with a Zod schema and replaces it with the clean result. */
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) {
    // One message per field (the first failed rule) keeps the API and the UI simple.
    const seen = new Set();
    const errors = [];
    for (const issue of result.error.issues) {
      const field = issue.path.join('.') || 'body';
      if (seen.has(field)) continue;
      seen.add(field);
      errors.push({ field, message: issue.message });
    }
    return next(new AppError('Please correct the highlighted fields', 422, 'VALIDATION_ERROR', errors));
  }
  req.body = result.data;
  return next();
};

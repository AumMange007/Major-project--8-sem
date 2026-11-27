import fs from 'node:fs';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'NOT_FOUND'));
}

/**
 * Single place where every error becomes a JSON response:
 *   { success: false, message, code, errors? }
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // A request that fails must not leave an orphaned upload on disk.
  if (req.file?.path) fs.rmSync(req.file.path, { force: true }); // tiny file, error path only

  let status = 500;
  let code = 'INTERNAL_ERROR';
  let message = 'Something went wrong on our side. Please try again.';
  let errors;

  if (err instanceof AppError) {
    ({ statusCode: status, code, message, errors } = err);
  } else if (err instanceof multer.MulterError) {
    status = 400;
    code = 'UPLOAD_ERROR';
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Image file size must not exceed the allowed limit (max 5 MB)';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded in a single request (max 5)';
    } else {
      message = `Upload error: ${err.message}`;
    }
  } else if (err?.code === 11000) {
    // Unique index violation (race-safe duplicate email protection)
    status = 409;
    code = 'DUPLICATE';
    message = 'An account with this email already exists';
  } else if (err?.name === 'ValidationError' && err.errors) {
    status = 422;
    code = 'VALIDATION_ERROR';
    message = 'Please correct the highlighted fields';
    errors = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    code = 'MALFORMED_JSON';
    message = 'Request body is not valid JSON';
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request body is too large';
  }

  if (status >= 500) console.error(err);

  res.status(status).json({
    success: false,
    message,
    code,
    ...(errors && { errors }),
    ...(!env.isProd && status >= 500 && { stack: err?.stack }),
  });
}

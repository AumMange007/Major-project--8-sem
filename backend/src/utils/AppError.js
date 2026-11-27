/**
 * Operational error: something we expect can happen (bad input, wrong
 * password, missing session). The central error handler turns it into a
 * clean JSON response. Anything that is NOT an AppError is treated as a bug.
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', errors = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}

/**
 * Consistent success envelope:
 *   { success: true, message: "...", data: { ... } }
 * Errors use { success: false, message, code, errors? } (see errorHandler.js).
 */
export function sendSuccess(res, { status = 200, message = 'OK', data = {} } = {}) {
  return res.status(status).json({ success: true, message, data });
}

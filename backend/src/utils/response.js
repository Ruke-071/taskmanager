/**
 * Send a consistent success response.
 * Shape: { success: true, message, data }
 *
 * @param {import("express").Response} res
 * @param {number} statusCode - HTTP status code (default 200)
 * @param {string} message - Human-readable success message
 * @param {object|Array} data - The response payload
 */
export const sendSuccess = (res, statusCode = 200, message = "Success", data = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Send a consistent error response.
 * Shape: { success: false, message, errors }
 *
 * @param {import("express").Response} res
 * @param {number} statusCode - HTTP status code (default 500)
 * @param {string} message - Human-readable error message
 * @param {Array} errors - Optional array of detailed error objects (e.g. from Zod)
 */
export const sendError = (res, statusCode = 500, message = "Internal Server Error", errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

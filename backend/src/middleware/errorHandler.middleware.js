import { sendError } from "../utils/response.js";

/**
 * Global error-handling middleware.
 * Must have exactly 4 parameters — Express identifies error handlers by arity.
 *
 * Catches errors thrown or passed via next(err) from anywhere in the app.
 * Maps well-known error types to appropriate HTTP status codes.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Log the full error in development, minimal info in production
  if (process.env.NODE_ENV === "development") {
    console.error(`[ERROR] ${req.method} ${req.path}`, err);
  } else {
    console.error(`[ERROR] ${req.method} ${req.path} — ${err.message}`);
  }

  // Prisma known request errors (e.g. unique constraint violation)
  if (err.name === "PrismaClientKnownRequestError") {
    if (err.code === "P2002") {
      return sendError(res, 409, "A record with this value already exists.", []);
    }
    if (err.code === "P2025") {
      return sendError(res, 404, "Record not found.", []);
    }
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    return sendError(res, 401, "Invalid token.", []);
  }
  if (err.name === "TokenExpiredError") {
    return sendError(res, 401, "Token has expired.", []);
  }

  // Default: use the error's own status code if set, otherwise 500
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";

  return sendError(res, statusCode, message, []);
};

export default errorHandler;

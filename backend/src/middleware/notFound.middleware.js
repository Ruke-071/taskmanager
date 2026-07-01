import { sendError } from "../utils/response.js";

/**
 * 404 Not Found handler.
 * Mounted AFTER all routes — catches any request that didn't match a route.
 */
const notFound = (req, res) => {
  return sendError(
    res,
    404,
    `Route not found: ${req.method} ${req.originalUrl}`,
    []
  );
};

export default notFound;

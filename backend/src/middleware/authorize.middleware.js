import { sendError } from "../utils/response.js";

/**
 * Authorization middleware factory.
 *
 * Returns a middleware that checks whether req.user.role is in the allowed list.
 * Must be used AFTER the authenticate middleware (which sets req.user).
 *
 * Usage:
 *   router.get("/admin/users", authenticate, authorize("ADMIN"), controller.listUsers);
 *   router.get("/tasks",       authenticate, authorize("USER", "ADMIN"), controller.getTasks);
 *
 * @param {...string} roles - One or more allowed roles (e.g. "USER", "ADMIN")
 * @returns {import("express").RequestHandler}
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    // Should never happen if authenticate runs first, but guard defensively
    return sendError(res, 401, "Access denied. Not authenticated.");
  }

  if (!roles.includes(req.user.role)) {
    return sendError(
      res,
      403,
      `Access denied. Required role: ${roles.join(" or ")}. Your role: ${req.user.role}.`
    );
  }

  next();
};

export default authorize;

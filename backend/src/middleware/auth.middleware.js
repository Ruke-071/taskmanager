import { verifyToken } from "../config/jwt.js";
import prisma from "../config/prisma.js";
import { sendError } from "../utils/response.js";

/**
 * Authentication middleware.
 *
 * Extracts the JWT from the Authorization header, verifies it,
 * fetches the user from the database, and attaches them to req.user.
 *
 * Expected header format:
 *   Authorization: Bearer <token>
 *
 * If any step fails, responds with 401 and does NOT call next().
 */
const authenticate = async (req, res, next) => {
  try {
    // 1. Extract the token from the Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, 401, "Access denied. No token provided.");
    }

    const token = authHeader.split(" ")[1];

    // 2. Verify the token — throws JsonWebTokenError or TokenExpiredError if invalid
    const decoded = verifyToken(token);

    // 3. Fetch the user from DB to confirm they still exist
    // This also ensures a deleted user's token is immediately rejected.
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, name: true, email: true, role: true },
      // password is never selected — select list is explicit
    });

    if (!user) {
      return sendError(res, 401, "Access denied. User no longer exists.");
    }

    // 4. Attach the user to the request — controllers can access req.user
    req.user = user;

    next();
  } catch (err) {
    // JsonWebTokenError and TokenExpiredError are handled by the global error handler
    next(err);
  }
};

export default authenticate;

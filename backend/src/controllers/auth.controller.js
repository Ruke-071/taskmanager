import { registerUser, loginUser } from "../services/auth.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * POST /api/v1/auth/register
 * Register a new user account.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await registerUser({ name, email, password });

    return sendSuccess(res, 201, "Account created successfully.", { user, token });
  } catch (err) {
    next(err); // forward to global error handler
  }
};

/**
 * POST /api/v1/auth/login
 * Authenticate a user and return a JWT.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser({ email, password });

    return sendSuccess(res, 200, "Login successful.", { user, token });
  } catch (err) {
    next(err);
  }
};

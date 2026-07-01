import { Router } from "express";
import * as authController from "../../controllers/auth.controller.js";
import validate from "../../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "../../validators/auth.validator.js";

const router = Router();

/**
 * @route  POST /api/v1/auth/register
 * @access Public
 * @desc   Register a new user account
 */
router.post("/register", validate(registerSchema), authController.register);

/**
 * @route  POST /api/v1/auth/login
 * @access Public
 * @desc   Authenticate user and return JWT
 */
router.post("/login", validate(loginSchema), authController.login);

export default router;

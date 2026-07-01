import { Router } from "express";
import authRoutes from "./auth.routes.js";
import taskRoutes from "./task.routes.js";
import authenticate from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import { sendSuccess } from "../../utils/response.js";
import * as taskController from "../../controllers/task.controller.js";

const router = Router();

// ── Health Check ──────────────────────────────────────────────
router.get("/health", (req, res) => {
  res.json({ success: true, message: "API v1 is healthy", data: { version: "1.0.0" } });
});

// ── Auth Routes (public) ──────────────────────────────────────
router.use("/auth", authRoutes);

// ── Profile Route (any authenticated user) ────────────────────
router.get("/me", authenticate, (req, res) => {
  return sendSuccess(res, 200, "Profile retrieved.", { user: req.user });
});

// ── Task Routes ───────────────────────────────────────────────
router.use("/tasks", taskRoutes);

// ── Admin Routes ──────────────────────────────────────────────
router.get(
  "/admin/users",
  authenticate,
  authorize("ADMIN"),
  taskController.getAllUsers
);

export default router;


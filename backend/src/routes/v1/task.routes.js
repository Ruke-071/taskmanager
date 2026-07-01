import { Router } from "express";
import * as taskController from "../../controllers/task.controller.js";
import authenticate from "../../middleware/auth.middleware.js";
import authorize from "../../middleware/authorize.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdParamSchema,
} from "../../validators/task.validator.js";

const router = Router();

// All task routes require authentication
router.use(authenticate);

/**
 * @route  GET /api/v1/tasks
 * @access USER (own tasks) | ADMIN (all tasks)
 */
router.get("/", taskController.getAllTasks);

/**
 * @route  GET /api/v1/tasks/:id
 * @access USER (own task only) | ADMIN (any task)
 */
router.get("/:id", validate(taskIdParamSchema), taskController.getTaskById);

/**
 * @route  POST /api/v1/tasks
 * @access USER | ADMIN
 */
router.post("/", validate(createTaskSchema), taskController.createTask);

/**
 * @route  PUT /api/v1/tasks/:id
 * @access USER (own task only) | ADMIN (any task)
 */
router.put("/:id", validate(updateTaskSchema), taskController.updateTask);

/**
 * @route  DELETE /api/v1/tasks/:id
 * @access USER (own task only) | ADMIN (any task)
 */
router.delete("/:id", validate(taskIdParamSchema), taskController.deleteTask);

export default router;

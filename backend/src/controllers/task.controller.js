import * as taskService from "../services/task.service.js";
import { sendSuccess } from "../utils/response.js";

/**
 * GET /api/v1/tasks
 * Returns all tasks the authenticated user is allowed to see.
 */
export const getAllTasks = async (req, res, next) => {
  try {
    const tasks = await taskService.getAllTasks(req.user);
    return sendSuccess(res, 200, "Tasks retrieved successfully.", { tasks });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/tasks/:id
 * Returns a single task by ID (ownership enforced in service).
 */
export const getTaskById = async (req, res, next) => {
  try {
    const task = await taskService.getTaskById(req.user, req.params.id);
    return sendSuccess(res, 200, "Task retrieved successfully.", { task });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/v1/tasks
 * Creates a new task assigned to the authenticated user.
 */
export const createTask = async (req, res, next) => {
  try {
    const { title, description } = req.body;
    const task = await taskService.createTask(req.user, { title, description });
    return sendSuccess(res, 201, "Task created successfully.", { task });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/v1/tasks/:id
 * Updates a task (ownership enforced in service).
 */
export const updateTask = async (req, res, next) => {
  try {
    const task = await taskService.updateTask(req.user, req.params.id, req.body);
    return sendSuccess(res, 200, "Task updated successfully.", { task });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/v1/tasks/:id
 * Deletes a task (ownership enforced in service).
 */
export const deleteTask = async (req, res, next) => {
  try {
    await taskService.deleteTask(req.user, req.params.id);
    return sendSuccess(res, 200, "Task deleted successfully.", {});
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/v1/admin/users
 * [ADMIN ONLY] Returns all users in the system.
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await taskService.getAllUsers();
    return sendSuccess(res, 200, "Users retrieved successfully.", { users });
  } catch (err) {
    next(err);
  }
};

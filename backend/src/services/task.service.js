import prisma from "../config/prisma.js";

// ─────────────────────────────────────────────────────────────
// Helper: Build a Prisma "where" clause based on user role.
//
// ADMIN → no ownership filter (can access any task)
// USER  → scoped to their own tasks only (userId must match)
// ─────────────────────────────────────────────────────────────
const ownershipFilter = (user, taskId = null) => {
  const filter = {};
  if (taskId) filter.id = taskId;
  if (user.role !== "ADMIN") filter.userId = user.id; // enforce ownership for non-admins
  return filter;
};

/**
 * Get all tasks.
 * ADMIN → all tasks in the system, with owner info.
 * USER  → only their own tasks.
 *
 * @param {object} user - req.user (id, role)
 * @returns {Task[]}
 */
export const getAllTasks = async (user) => {
  const tasks = await prisma.task.findMany({
    where: ownershipFilter(user),
    orderBy: { createdAt: "desc" },
    // Admins see who owns each task
    include: user.role === "ADMIN" ? { user: { select: { id: true, name: true, email: true } } } : false,
  });

  return tasks;
};

/**
 * Get a single task by ID.
 * ADMIN → any task. USER → only their own task.
 *
 * @param {object} user - req.user
 * @param {string} taskId
 * @returns {Task}
 * @throws {Error} 404 if not found or ownership check fails
 */
export const getTaskById = async (user, taskId) => {
  const task = await prisma.task.findFirst({
    where: ownershipFilter(user, taskId),
    include: user.role === "ADMIN" ? { user: { select: { id: true, name: true, email: true } } } : false,
  });

  if (!task) {
    // We deliberately do NOT say "you don't own this task" — that would leak
    // the existence of tasks belonging to other users. Always return 404.
    const error = new Error("Task not found.");
    error.statusCode = 404;
    throw error;
  }

  return task;
};

/**
 * Create a new task.
 * Any authenticated user can create a task. It is always assigned to them.
 *
 * @param {object} user - req.user
 * @param {{ title: string, description?: string }} data
 * @returns {Task}
 */
export const createTask = async (user, { title, description }) => {
  const task = await prisma.task.create({
    data: {
      title,
      description,
      userId: user.id, // always assigned to the authenticated user
    },
  });

  return task;
};

/**
 * Update a task.
 * ADMIN → any task. USER → only their own task.
 *
 * @param {object} user - req.user
 * @param {string} taskId
 * @param {{ title?: string, description?: string, completed?: boolean }} data
 * @returns {Task}
 * @throws {Error} 404 if not found or ownership check fails
 */
export const updateTask = async (user, taskId, data) => {
  // First confirm the task exists and the user has access
  await getTaskById(user, taskId);

  const task = await prisma.task.update({
    where: { id: taskId },
    data, // Prisma only updates provided fields
  });

  return task;
};

/**
 * Delete a task.
 * ADMIN → any task. USER → only their own task.
 *
 * @param {object} user - req.user
 * @param {string} taskId
 * @returns {void}
 * @throws {Error} 404 if not found or ownership check fails
 */
export const deleteTask = async (user, taskId) => {
  // First confirm the task exists and the user has access
  await getTaskById(user, taskId);

  await prisma.task.delete({
    where: { id: taskId },
  });
};

/**
 * [ADMIN ONLY] Get all users in the system.
 *
 * @returns {User[]} (without passwords)
 */
export const getAllUsers = async () => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    omit: { password: true },
  });

  return users;
};

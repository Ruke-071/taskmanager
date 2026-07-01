import { z } from "zod";

/**
 * Schema for POST /api/v1/tasks — create a task
 */
export const createTaskSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: "Title is required." })
      .trim()
      .min(1, "Title cannot be empty.")
      .max(200, "Title must be at most 200 characters."),

    description: z
      .string()
      .trim()
      .max(2000, "Description must be at most 2000 characters.")
      .optional(),
  }),
});

/**
 * Schema for PUT /api/v1/tasks/:id — update a task
 */
export const updateTaskSchema = z.object({
  params: z.object({
    id: z.string({ required_error: "Task ID is required." }).min(1, "Task ID is required."),
  }),
  body: z
    .object({
      title: z
        .string()
        .trim()
        .min(1, "Title cannot be empty.")
        .max(200, "Title must be at most 200 characters.")
        .optional(),

      description: z
        .string()
        .trim()
        .max(2000, "Description must be at most 2000 characters.")
        .optional(),

      completed: z.boolean({ invalid_type_error: "Completed must be a boolean." }).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: "At least one field (title, description, or completed) must be provided.",
    }),
});

/**
 * Schema for GET/DELETE /api/v1/tasks/:id — routes with only an ID param
 */
export const taskIdParamSchema = z.object({
  params: z.object({
    id: z.string({ required_error: "Task ID is required." }).min(1, "Task ID is required."),
  }),
});

import { sendError } from "../utils/response.js";

/**
 * Middleware factory that validates a request against a Zod schema.
 *
 * Usage:
 *   router.post("/register", validate(registerSchema), authController.register);
 *
 * The schema should be shaped as:
 *   z.object({ body: z.object({...}), params: z.object({...}), query: z.object({...}) })
 *
 * @param {import("zod").ZodSchema} schema
 * @returns {import("express").RequestHandler}
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    // Zod v4 uses .issues (renamed from .errors in v3)
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.slice(1).join("."), // remove leading "body"/"params" segment
      message: issue.message,
    }));

    return sendError(res, 422, "Validation failed.", errors);
  }

  // Merge validated (and transformed) data back onto the request.
  // NOTE: Express v5 makes req.params and req.query read-only properties,
  // so we use Object.assign to mutate them in-place rather than reassigning.
  if (result.data.body) req.body = result.data.body;
  if (result.data.params) Object.assign(req.params, result.data.params);
  if (result.data.query) Object.assign(req.query, result.data.query);

  next();
};

export default validate;

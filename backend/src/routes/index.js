import { Router } from "express";
import v1Router from "./v1/index.js";

const router = Router();

// Mount v1 — adding v2 later is as simple as:
//   import v2Router from "./v2/index.js";
//   router.use("/v2", v2Router);
router.use("/v1", v1Router);

export default router;

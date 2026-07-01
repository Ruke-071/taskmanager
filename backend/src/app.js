import express from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import rateLimit from "express-rate-limit";

import apiRouter from "./routes/index.js";
import errorHandler from "./middleware/errorHandler.middleware.js";
import notFound from "./middleware/notFound.middleware.js";

import swaggerUi from "swagger-ui-express";
import YAML from "yamljs";
import path from "path";

const app = express();

// Load Swagger Document
// process.cwd() ensures it always finds the file from the backend root
const swaggerDocument = YAML.load(path.join(process.cwd(), "swagger/openapi.yaml"));

// ─────────────────────────────────────────────
// Security Middleware
// ─────────────────────────────────────────────


// Helmet sets secure HTTP headers (XSS protection, no sniff, etc.)
app.use(helmet());

// CORS — only allow requests from the configured frontend origin
const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim())
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS policy: Origin '${origin}' is not allowed.`));
      }
    },
    credentials: true, // allow cookies / Authorization header
  })
);

// Rate limiter — prevents brute-force and DDoS attacks
// 100 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,  // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
    errors: [],
  },
});
app.use(limiter);

// ─────────────────────────────────────────────
// Request Parsing
// ─────────────────────────────────────────────

app.use(express.json());           // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─────────────────────────────────────────────
// Logging
// ─────────────────────────────────────────────

// Morgan logs every HTTP request — 'dev' format for readability during development
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

// All routes are prefixed with /api (versioning handled inside the router)
app.use("/api", apiRouter);

// Serve Swagger UI documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// ─────────────────────────────────────────────
// Error Handling (must be last)
// ─────────────────────────────────────────────

app.use(notFound);      // 404 — catches unmatched routes
app.use(errorHandler);  // 500 — catches errors passed via next(err)

export default app;

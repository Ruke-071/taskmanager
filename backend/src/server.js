import "dotenv/config"; // Must be first — loads .env before anything else imports process.env
import app from "./app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  console.log(`📋 API:     http://localhost:${PORT}/api/v1/health`);
  console.log(`📚 Swagger: http://localhost:${PORT}/api-docs\n`);
});

// Graceful shutdown — close the DB connection pool on process termination
// This prevents connection leaks in containerised / serverless environments
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("SIGINT received. Shutting down gracefully...");
  server.close(() => {
    console.log("HTTP server closed.");
    process.exit(0);
  });
});

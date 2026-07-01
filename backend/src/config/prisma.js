import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// Prisma v7: The runtime connection must use the PgBouncer pooler URL (DATABASE_URL)
// for efficient connection pooling across requests.
// The DIRECT_URL is only used by prisma.config.ts during migrations.
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not set.");
}

const adapter = new PrismaPg({ connectionString });

// Singleton — instantiated once, shared across all modules.
// Never create a new PrismaClient per request; it would exhaust the pool.
const prisma = new PrismaClient({
  adapter,
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "warn", "error"]
      : ["error"],
});

export default prisma;

import { defineConfig } from "prisma/config";
import "dotenv/config";

// Prisma v7: Connection URLs live here, not in schema.prisma.
// - migrate.adapter uses DIRECT_URL (session mode, port 5432)
//   because PgBouncer (transaction mode) doesn't support DDL migrations.
// - The PrismaClient at runtime will use DATABASE_URL (pooler, port 6543).
export default defineConfig({
  earlyAccess: true,
  schema: "prisma/schema.prisma",
  datasource: {
    // Used by prisma migrate — must be a direct connection, not PgBouncer
    url: process.env.DIRECT_URL!,
  },
});

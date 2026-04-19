import "dotenv/config";
import path from "node:path";
import { defineConfig } from "prisma/config";

const isProduction = !!process.env.TURSO_DATABASE_URL;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: isProduction
    ? { url: process.env.TURSO_DATABASE_URL! }
    : { url: process.env.DATABASE_URL ?? `file:${path.join(process.cwd(), "dev.db")}` },
});

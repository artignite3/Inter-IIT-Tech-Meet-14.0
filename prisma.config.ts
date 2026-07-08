// prisma.config.ts
import "dotenv/config";
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  // Path to your schema
  schema: "prisma/schema.prisma",

  // Optional: migrations folder (good to keep)
  migrations: {
    path: "prisma/migrations",
  },

  // 👇 This is where DATABASE_URL lives now
  datasource: {
    url: env("DATABASE_URL"),
    // If you have a DIRECT_URL and really need it:
    // directUrl: env("DIRECT_URL"),
  },
});

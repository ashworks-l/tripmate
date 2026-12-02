import { defineConfig } from "prisma/config";
import { config } from "dotenv";

// Load local Vercel environment variables
config({ path: ".env.development.local" });
config();

export default defineConfig({
  schema: "prisma/schema.prisma",

  migrations: {
    path: "prisma/migrations",
  },

  datasource: {
    url:
      process.env["DATABASE_URL_UNPOOLED"] ??
      process.env["DATABASE_URL"],
  },
});
import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { config as loadEnv } from "dotenv";

if (process.env.NODE_ENV !== "production") {
  loadEnv({ path: ".env.development.local" });
  loadEnv({ path: ".env" });
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const connectionString = process.env.DATABASE_URL?.trim();

if (!connectionString) {
  throw new Error(
    "DATABASE_URL environment variable is not configured."
  );
}

let databaseUrl: URL;

try {
  databaseUrl = new URL(connectionString);
} catch {
  throw new Error("DATABASE_URL is not a valid URL.");
}

if (
  databaseUrl.protocol !== "postgresql:" &&
  databaseUrl.protocol !== "postgres:"
) {
  throw new Error(
    "DATABASE_URL must use PostgreSQL protocol."
  );
}

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter: new PrismaNeonHttp(connectionString, {}),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;

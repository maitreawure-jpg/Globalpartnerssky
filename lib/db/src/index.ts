import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === "production";
const connectionString = isProduction
  ? process.env.NEON_PRODUCTION_DATABASE_URL
  : process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    isProduction
      ? "NEON_PRODUCTION_DATABASE_URL must be set in production."
      : "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

if (isProduction) {
  let hostname: string;
  try {
    hostname = new URL(connectionString).hostname;
  } catch {
    throw new Error("NEON_PRODUCTION_DATABASE_URL must be a valid URL.");
  }
  if (!hostname.endsWith(".neon.tech")) {
    throw new Error("Production database must use a Neon endpoint.");
  }
}

export const pool = new Pool({ connectionString });
export const db = drizzle(pool, { schema });

export * from "./schema";

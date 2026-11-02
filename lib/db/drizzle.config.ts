import { defineConfig } from "drizzle-kit";
import path from "path";

const isProduction = process.env.NODE_ENV === "production";
const databaseUrl = isProduction
  ? process.env.NEON_PRODUCTION_DATABASE_URL
  : process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(isProduction
    ? "NEON_PRODUCTION_DATABASE_URL must be set for production schema changes."
    : "DATABASE_URL, ensure the development database is provisioned");
}

export default defineConfig({
  schema: path.join(__dirname, "./src/schema/index.ts"),
  dialect: "postgresql",
  dbCredentials: {
    url: databaseUrl,
  },
});

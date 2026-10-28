import { pgTable, text, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";
import { profiles } from "./globalpartnersky";

export const authCredentials = pgTable("gp_auth_credentials", {
  userId: text("user_id").primaryKey().references(() => profiles.id),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("gp_auth_credentials_email_unique").on(table.email)]);

export const authSessions = pgTable("gp_auth_sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().references(() => profiles.id),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("gp_auth_sessions_user_idx").on(table.userId), index("gp_auth_sessions_expiry_idx").on(table.expiresAt)]);

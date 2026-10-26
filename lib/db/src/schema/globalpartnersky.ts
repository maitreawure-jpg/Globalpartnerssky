import { pgTable, text, timestamp, uuid, integer, doublePrecision, boolean, index, uniqueIndex } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const profiles = pgTable("gp_profiles", {
  id: text("id").primaryKey(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  role: text("role", { enum: ["client", "staff", "admin"] }).notNull().default("client"),
  adminBootstrapApplied: boolean("admin_bootstrap_applied").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const applications = pgTable("gp_applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  reference: text("reference").notNull().unique(),
  ownerId: text("owner_id").notNull().references(() => profiles.id),
  email: text("email").notNull(),
  product: text("product").notNull(),
  amount: integer("amount").notNull(),
  months: integer("months").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull(),
  income: doublePrecision("income").notNull(),
  charges: doublePrecision("charges").notNull(),
  employment: text("employment").notNull(),
  housing: text("housing").notNull(),
  status: text("status", { enum: ["draft", "submitted", "review", "documents_requested", "approved", "rejected", "cancelled"] }).notNull().default("draft"),
  consentAt: timestamp("consent_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [index("gp_cases_owner_idx").on(t.ownerId), index("gp_cases_status_idx").on(t.status)]);

export const caseMessages = pgTable("gp_case_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  senderId: text("sender_id").notNull(),
  clientMessageId: uuid("client_message_id").defaultRandom().notNull(),
  senderName: text("sender_name").notNull(),
  text: text("text").notNull(),
  internal: boolean("internal").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => [uniqueIndex("gp_message_retry_key").on(t.applicationId, t.senderId, t.clientMessageId)]);

export const caseEvents = pgTable("gp_case_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  label: text("label").notNull(),
  actorId: text("actor_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const caseDocuments = pgTable("gp_case_documents", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  ownerId: text("owner_id").notNull(),
  name: text("name").notNull(),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  objectPath: text("object_path").notNull().unique(),
  status: text("status", { enum: ["pending", "uploaded"] }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const inquiries = pgTable("gp_inquiries", {
  id: uuid("id").defaultRandom().primaryKey(),
  reference: text("reference").notNull().unique(),
  kind: text("kind", { enum: ["contact", "callback", "complaint", "unsubscribe", "insurance", "cashback"] }).notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  message: text("message").notNull(),
  consent: boolean("consent").notNull(),
  status: text("status", { enum: ["new", "processing", "done"] }).notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertApplicationSchema = createInsertSchema(applications);
export const insertProfileSchema = createInsertSchema(profiles);
export const insertInquirySchema = createInsertSchema(inquiries);
export type ApplicationRecord = typeof applications.$inferSelect;
export type ProfileRecord = typeof profiles.$inferSelect;

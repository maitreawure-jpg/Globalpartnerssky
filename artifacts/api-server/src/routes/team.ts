import { Router } from "express";
import { and, count, desc, eq, ne, sql } from "drizzle-orm";
import { db, applications, inquiries, profiles, authCredentials } from "@workspace/db";
import { ListInquiriesResponse, UpdateInquiryBody, UpdateInquiryResponse, GetTeamSummaryResponse, GetLegacyMigrationStatusResponse, ListTeamMembersResponse, UpdateTeamMemberBody, UpdateTeamMemberResponse } from "@workspace/api-zod";
import { authenticated, staffOnly, adminOnly } from "../middlewares/auth";

export const teamRouter = Router();
teamRouter.use("/team", authenticated, staffOnly, (_req, res, next) => { res.setHeader("Cache-Control", "private, no-store"); next(); });

teamRouter.get("/team/summary", async (_req, res) => {
  const [summary] = await db.select({
    total: count(),
    submitted: sql<number>`count(*) filter (where ${applications.status} = 'submitted')::int`,
    review: sql<number>`count(*) filter (where ${applications.status} = 'review')::int`,
    documentsRequested: sql<number>`count(*) filter (where ${applications.status} = 'documents_requested')::int`,
    approved: sql<number>`count(*) filter (where ${applications.status} = 'approved')::int`,
    amount: sql<number>`coalesce(sum(${applications.amount}), 0)::float8`,
  }).from(applications).where(ne(applications.status, "draft"));
  const [queue] = await db.select({ total: count() }).from(inquiries).where(ne(inquiries.status, "done"));
  res.json(GetTeamSummaryResponse.parse({ ...summary, inquiries: queue.total }));
});

teamRouter.get("/team/inquiries", async (_req, res) => {
  const rows = await db.select().from(inquiries).orderBy(desc(inquiries.createdAt));
  res.json(ListInquiriesResponse.parse(JSON.parse(JSON.stringify(rows.map((row) => ({ ...row, phone: row.phone ?? undefined }))))));
});

teamRouter.patch("/team/inquiries/:id", async (req, res) => {
  const parsed = UpdateInquiryBody.safeParse(req.body);
  if (!parsed.success || !/^[0-9a-f-]{36}$/i.test(String(req.params.id))) { res.status(400).json({ error: "Demande invalide." }); return; }
  const [row] = await db.update(inquiries).set(parsed.data).where(eq(inquiries.id, String(req.params.id))).returning();
  if (!row) { res.status(404).json({ error: "Demande introuvable." }); return; }
  res.json(UpdateInquiryResponse.parse(JSON.parse(JSON.stringify({ ...row, phone: row.phone ?? undefined }))));
});

teamRouter.get("/team/members", adminOnly, async (_req, res) => {
  const rows = await db.select().from(profiles).orderBy(desc(profiles.createdAt));
  res.json(ListTeamMembersResponse.parse(rows));
});

teamRouter.get("/team/migration-status", adminOnly, async (_req, res) => {
  const [counts] = await db.select({
    totalProfiles: count(profiles.id),
    migratedProfiles: count(authCredentials.userId),
  }).from(profiles).leftJoin(authCredentials, eq(authCredentials.userId, profiles.id));
  const totalProfiles = counts.totalProfiles;
  const migratedProfiles = counts.migratedProfiles;
  const remainingProfiles = totalProfiles - migratedProfiles;
  res.json(GetLegacyMigrationStatusResponse.parse({
    totalProfiles,
    migratedProfiles,
    remainingProfiles,
    clerkRetirementReady: remainingProfiles === 0,
  }));
});

teamRouter.patch("/team/members", adminOnly, async (req, res) => {
  const parsed = UpdateTeamMemberBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Rôle invalide." }); return; }
  if (parsed.data.id === req.profile!.id) { res.status(409).json({ error: "Vous ne pouvez pas modifier votre propre rôle." }); return; }
  const [row] = await db.update(profiles).set({ role: parsed.data.role }).where(eq(profiles.id, parsed.data.id)).returning();
  if (!row) { res.status(404).json({ error: "Compte introuvable. Le membre doit d’abord se connecter." }); return; }
  res.json(UpdateTeamMemberResponse.parse(row));
});

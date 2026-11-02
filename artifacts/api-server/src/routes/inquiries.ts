import { Router } from "express";
import { randomUUID } from "node:crypto";
import { and, asc, eq } from "drizzle-orm";
import { db, inquiries, inquiryMessages } from "@workspace/db";
import {
  AddInquiryMessageBody, AddInquiryMessageResponse, CreateInquiryBody, CreateInquiryResponse,
  GetInquiryResponse, ListMyInquiriesResponse,
} from "@workspace/api-zod";
import { authenticated, isStaff } from "../middlewares/auth";

export const inquiriesRouter = Router();
inquiriesRouter.use("/inquiries", authenticated, (_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

const submitCounts = new Map<string, { count: number; expires: number }>();
function withinLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  for (const [key, entry] of submitCounts) if (entry.expires <= now) submitCounts.delete(key);
  const entry = submitCounts.get(ip) ?? { count: 0, expires: now + windowMs };
  if (entry.count >= limit) return false;
  entry.count += 1;
  submitCounts.set(ip, entry);
  return true;
}

const json = <T>(value: T) => JSON.parse(JSON.stringify(value));
const validId = /^[0-9a-f-]{36}$/i;

inquiriesRouter.post("/inquiries", async (req, res): Promise<void> => {
  const normalized = req.body && typeof req.body === "object"
    ? Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]))
    : req.body;
  const parsed = CreateInquiryBody.safeParse(normalized);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista lomakkeen kentät." }); return; }
  const body = parsed.data;
  if (!body.consent) { res.status(400).json({ error: "Suostumus vaaditaan viestin käsittelyyn." }); return; }
  if (body.website) { res.status(400).json({ error: "Tarkista lomakkeen tiedot." }); return; }
  if (body.phone && (!/^[+\d(). -]{8,25}$/.test(body.phone) || body.phone.replace(/\D/g, "").length < 8)) {
    res.status(400).json({ error: "Tarkista puhelinnumerosi." }); return;
  }
  if (body.kind === "callback" && !body.phone) {
    res.status(400).json({ error: "Puhelinnumero tarvitaan takaisinsoittoa varten." }); return;
  }
  if (!withinLimit(req.ip ?? "unknown", 12, 60 * 60_000)) {
    res.status(429).json({ error: "Liikaa pyyntöjä. Yritä myöhemmin uudelleen." }); return;
  }

  const existingWhere = and(
    eq(inquiries.ownerId, req.profile!.id),
    eq(inquiries.submissionKey, body.submissionKey),
  );
  const [prior] = await db.select().from(inquiries).where(existingWhere).limit(1);
  if (prior) {
    const matches = prior.kind === body.kind && prior.name === body.name.trim()
      && prior.email === body.email.trim().toLowerCase() && prior.message === body.message.trim();
    if (!matches) { res.status(409).json({ error: "Viestin lähetysavain on jo käytössä. Päivitä sivu ja yritä uudelleen." }); return; }
    res.status(201).json(CreateInquiryResponse.parse({ id: prior.id, reference: prior.reference, message: "Viestisi on tallennettu asiakastilillesi." }));
    return;
  }

  const reference = `GP-C-${randomUUID().slice(0, 8).toUpperCase()}`;
  const clientMessageId = body.submissionKey;
  const sender = req.profile!;
  try {
    const inquiry = await db.transaction(async (tx) => {
      const [row] = await tx.insert(inquiries).values({
        reference,
        ownerId: sender.id,
        submissionKey: body.submissionKey,
        kind: body.kind,
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        phone: body.phone?.trim() || sender.phone || null,
        message: body.message.trim(),
        consent: true,
      }).onConflictDoNothing().returning();
      if (!row) return undefined;
      await tx.insert(inquiryMessages).values({
        inquiryId: row.id,
        senderId: sender.id,
        senderName: sender.name,
        senderRole: sender.role,
        clientMessageId,
        text: body.message.trim(),
        internal: false,
      });
      return row;
    });
    if (inquiry) {
      res.status(201).json(CreateInquiryResponse.parse({
        id: inquiry.id,
        reference: inquiry.reference,
        message: "Viestisi on tallennettu asiakastilillesi.",
      }));
      return;
    }
  } catch (error) {
    req.log.warn({ errorType: error instanceof Error ? error.name : "UnknownError" }, "Could not save inquiry.");
  }

  const [duplicate] = await db.select().from(inquiries).where(existingWhere).limit(1);
  if (duplicate && duplicate.message === body.message.trim()) {
    res.status(201).json(CreateInquiryResponse.parse({
      id: duplicate.id, reference: duplicate.reference, message: "Viestisi on tallennettu asiakastilillesi.",
    }));
    return;
  }
  res.status(409).json({ error: "Viestin tallennus ei onnistunut. Tarkista tiedot ja yritä uudelleen." });
});

inquiriesRouter.get("/inquiries/mine", async (req, res) => {
  const rows = await db.select().from(inquiries).where(eq(inquiries.ownerId, req.profile!.id)).orderBy(inquiries.createdAt);
  res.json(ListMyInquiriesResponse.parse(json(rows)));
});

inquiriesRouter.get("/inquiries/:id", async (req, res): Promise<void> => {
  const id = String(req.params.id);
  if (!validId.test(id)) { res.status(404).json({ error: "Viestiä ei löytynyt." }); return; }
  const [inquiry] = await db.select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
  if (!inquiry || (inquiry.ownerId !== req.profile!.id && !isStaff(req))) {
    res.status(404).json({ error: "Viestiä ei löytynyt." }); return;
  }
  const messages = await db.select().from(inquiryMessages).where(and(
    eq(inquiryMessages.inquiryId, inquiry.id),
    isStaff(req) ? undefined : eq(inquiryMessages.internal, false),
  )).orderBy(asc(inquiryMessages.createdAt));
  res.json(GetInquiryResponse.parse(json({ inquiry, messages })));
});

inquiriesRouter.post("/inquiries/:id/messages", async (req, res): Promise<void> => {
  const id = String(req.params.id);
  if (!validId.test(id)) { res.status(404).json({ error: "Viestiä ei löytynyt." }); return; }
  const parsed = AddInquiryMessageBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista viestisi sisältö." }); return; }
  const [inquiry] = await db.select().from(inquiries).where(eq(inquiries.id, id)).limit(1);
  const staff = isStaff(req);
  if (!inquiry || (inquiry.ownerId !== req.profile!.id && !staff)) {
    res.status(404).json({ error: "Viestiä ei löytynyt." }); return;
  }
  if (parsed.data.internal && !staff) { res.status(403).json({ error: "Sisäiset muistiinpanot ovat vain tiimille." }); return; }
  if (inquiry.status === "done" && !staff) { res.status(409).json({ error: "Käsiteltyä keskustelua ei voi jatkaa." }); return; }
  if (!withinLimit(`${req.ip ?? "unknown"}:${req.profile!.id}`, 40, 60 * 60_000)) {
    res.status(429).json({ error: "Liikaa viestejä. Yritä myöhemmin uudelleen." }); return;
  }

  const clientMessageId = parsed.data.clientMessageId ?? randomUUID();
  const sender = req.profile!;
  const [created] = await db.insert(inquiryMessages).values({
    inquiryId: inquiry.id,
    senderId: sender.id,
    senderName: sender.name,
    senderRole: sender.role,
    clientMessageId,
    text: parsed.data.text.trim(),
    internal: parsed.data.internal,
  }).onConflictDoNothing().returning();
  if (created) {
    res.status(201).json(AddInquiryMessageResponse.parse(json(created)));
    return;
  }
  const [duplicate] = await db.select().from(inquiryMessages).where(and(
    eq(inquiryMessages.inquiryId, inquiry.id),
    eq(inquiryMessages.senderId, sender.id),
    eq(inquiryMessages.clientMessageId, clientMessageId),
  )).limit(1);
  if (!duplicate) { res.status(409).json({ error: "Viestin tallennus ei onnistunut." }); return; }
  res.status(201).json(AddInquiryMessageResponse.parse(json(duplicate)));
});

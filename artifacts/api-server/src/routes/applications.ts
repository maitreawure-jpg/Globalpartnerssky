import { Router, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, ilike, ne, or } from "drizzle-orm";
import { z } from "zod/v4";
import { db, applications, caseDocuments, caseMessages, caseEvents, type ApplicationRecord } from "@workspace/db";
import {
  CreateApplicationBody, CreateApplicationResponse, ListApplicationsResponse, GetApplicationResponse,
  UpdateApplicationBody, UpdateApplicationResponse, SubmitApplicationBody, SubmitApplicationResponse,
  UpdateApplicationStatusBody, UpdateApplicationStatusResponse, AddApplicationMessageBody, AddApplicationMessageResponse,
  RequestDocumentUploadBody, RequestDocumentUploadResponse, CompleteDocumentUploadResponse,
} from "@workspace/api-zod";
import { authenticated, isStaff } from "../middlewares/auth";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";

export const applicationsRouter = Router();
applicationsRouter.use(["/applications", "/documents"], authenticated);
const storage = new ObjectStorageService();
const json = <T>(v: T) => JSON.parse(JSON.stringify(v));
const validId = z.uuid();
const statusNames = { draft: "Brouillon", submitted: "Demande transmise", review: "En cours d’étude", documents_requested: "Pièces demandées", approved: "Avis favorable non contractuel", rejected: "Demande non retenue", cancelled: "Demande retirée" };

async function getAuthorized(req: Request, res: Response, id: string): Promise<ApplicationRecord | undefined> {
  if (!validId.safeParse(id).success) { res.status(404).json({ error: "Dossier introuvable." }); return; }
  const [app] = await db.select().from(applications).where(eq(applications.id, id));
  const owner = app?.ownerId === req.profile!.id;
  if (!app || (!owner && !(isStaff(req) && app.status !== "draft"))) {
    res.status(404).json({ error: "Dossier introuvable." }); return;
  }
  return app;
}

function input(body: unknown, update = false) {
  const normalized = body && typeof body === "object" ? Object.fromEntries(Object.entries(body).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])) : body;
  return (update ? UpdateApplicationBody : CreateApplicationBody).safeParse(normalized);
}

applicationsRouter.get("/me", authenticated, (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.json({ id: req.profile!.id, name: req.profile!.name, email: req.profile!.email, role: req.profile!.role });
});

applicationsRouter.use(["/applications", "/documents"], (_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

applicationsRouter.get("/applications", async (req, res) => {
  const staff = isStaff(req);
  const base = staff ? or(ne(applications.status, "draft"), eq(applications.ownerId, req.profile!.id)) : eq(applications.ownerId, req.profile!.id);
  const status = String(req.query.status ?? "");
  if (status && !(status in statusNames)) { res.status(400).json({ error: "Statut invalide." }); return; }
  const query = String(req.query.q ?? "").trim().slice(0, 150).replace(/[%_]/g, "\\$&");
  const rows = await db.select().from(applications).where(and(base,
    status ? eq(applications.status, status as ApplicationRecord["status"]) : undefined,
    query ? or(ilike(applications.reference, `%${query}%`), ilike(applications.firstName, `%${query}%`), ilike(applications.lastName, `%${query}%`)) : undefined,
  )).orderBy(desc(applications.updatedAt));
  res.json(ListApplicationsResponse.parse(json(rows)));
});

applicationsRouter.post("/applications", async (req, res) => {
  const parsed = input(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Informations de dossier invalides." }); return; }
  const app = await db.transaction(async (tx) => {
    const [row] = await tx.insert(applications).values({
      ...parsed.data, reference: `GP-${randomUUID().slice(0, 8).toUpperCase()}`, ownerId: req.profile!.id, email: req.profile!.email,
    }).returning();
    await tx.insert(caseEvents).values({ applicationId: row.id, actorId: req.profile!.id, label: "Brouillon enregistré" });
    return row;
  });
  res.status(201).json(CreateApplicationResponse.parse(json(app)));
});

applicationsRouter.get("/applications/:id", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  const [messages, documents, events] = await Promise.all([
    db.select().from(caseMessages).where(and(eq(caseMessages.applicationId, app.id), isStaff(req) ? undefined : eq(caseMessages.internal, false))).orderBy(asc(caseMessages.createdAt)),
    db.select().from(caseDocuments).where(and(eq(caseDocuments.applicationId, app.id), eq(caseDocuments.status, "uploaded"))).orderBy(asc(caseDocuments.createdAt)),
    db.select().from(caseEvents).where(eq(caseEvents.applicationId, app.id)).orderBy(asc(caseEvents.createdAt)),
  ]);
  res.json(GetApplicationResponse.parse(json({ application: app, messages, documents, events })));
});

applicationsRouter.patch("/applications/:id", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Seul votre brouillon peut être modifié." }); return; }
  const parsed = input(req.body, true);
  if (!parsed.success) { res.status(400).json({ error: "Informations de dossier invalides." }); return; }
  const [row] = await db.update(applications).set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
  if (!row) { res.status(409).json({ error: "Le dossier a été modifié. Actualisez la page." }); return; }
  res.json(UpdateApplicationResponse.parse(json(row)));
});

async function removeObject(path: string) {
  try { const file = await storage.getObjectEntityFile(path); await file.delete({ ignoreNotFound: true }); }
  catch (error) { if (!(error instanceof ObjectNotFoundError)) throw error; }
}

applicationsRouter.delete("/applications/:id", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Seul votre brouillon peut être supprimé ; une demande transmise peut être retirée." }); return; }
  const docs = await db.select().from(caseDocuments).where(eq(caseDocuments.applicationId, app.id));
  for (const doc of docs) await removeObject(doc.objectPath);
  const removed = await db.delete(applications).where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
  if (!removed.length) { res.status(409).json({ error: "Le statut du dossier a changé." }); return; }
  res.json({ success: true });
});

applicationsRouter.post("/applications/:id/submit", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Ce dossier ne peut pas être soumis." }); return; }
  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.consent) { res.status(400).json({ error: "Vous devez accepter la transmission pour étude manuelle." }); return; }
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx.update(applications).set({ status: "submitted", consentAt: new Date(), updatedAt: new Date() })
      .where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
    if (row) await tx.insert(caseEvents).values({ applicationId: app.id, actorId: req.profile!.id, label: "Demande transmise pour étude manuelle — sans engagement de financement" });
    return row;
  });
  if (!updated) { res.status(409).json({ error: "La demande a déjà été transmise." }); return; }
  res.json(SubmitApplicationResponse.parse(json(updated)));
});

applicationsRouter.patch("/applications/:id/status", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  const parsed = UpdateApplicationStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Statut invalide." }); return; }
  const { status, reason } = parsed.data;
  const active = ["draft", "submitted", "review", "documents_requested"].includes(app.status);
  if (!active || status === "draft" || status === "submitted" || status === app.status ||
      (!isStaff(req) && status !== "cancelled") || (app.status === "draft" && status !== "cancelled")) {
    res.status(409).json({ error: "Cette transition n’est pas autorisée." }); return;
  }
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx.update(applications).set({ status, updatedAt: new Date() })
      .where(and(eq(applications.id, app.id), eq(applications.status, app.status))).returning();
    if (row) await tx.insert(caseEvents).values({
      applicationId: app.id, actorId: req.profile!.id, label: statusNames[status] + (reason?.trim() ? ` : ${reason.trim()}` : ""),
    });
    return row;
  });
  if (!updated) { res.status(409).json({ error: "Le statut a changé. Actualisez." }); return; }
  res.json(UpdateApplicationStatusResponse.parse(json(updated)));
});

applicationsRouter.post("/applications/:id/messages", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (!isStaff(req) && ["approved", "rejected", "cancelled"].includes(app.status)) {
    res.status(409).json({ error: "La messagerie de ce dossier est clôturée." }); return;
  }
  const parsed = AddApplicationMessageBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.text.trim()) { res.status(400).json({ error: "Écrivez un message." }); return; }
  if (parsed.data.internal && !isStaff(req)) { res.status(403).json({ error: "Notes internes réservées à l’équipe." }); return; }
  const requestedText = parsed.data.text.trim();
  const internal = parsed.data.internal ?? false;
  const clientMessageId = parsed.data.clientMessageId ?? randomUUID();
  const row = await db.transaction(async (tx) => {
    const [created] = await tx.insert(caseMessages).values({
      applicationId: app.id, senderId: req.profile!.id,
      clientMessageId,
      senderName: isStaff(req) ? "Équipe Globalpartnersky" : `${app.firstName} ${app.lastName}`,
      text: requestedText, internal,
    }).onConflictDoNothing({ target: [caseMessages.applicationId, caseMessages.senderId, caseMessages.clientMessageId] }).returning();
    if (created) {
      await tx.update(applications).set({ updatedAt: new Date() }).where(eq(applications.id, app.id));
      return created;
    }
    const [existing] = await tx.select().from(caseMessages).where(and(
      eq(caseMessages.applicationId, app.id), eq(caseMessages.senderId, req.profile!.id), eq(caseMessages.clientMessageId, clientMessageId),
    ));
    return existing;
  });
  if (!row || row.text !== requestedText || row.internal !== internal) {
    res.status(409).json({ error: "Cette référence d’envoi a déjà été utilisée pour un autre message." }); return;
  }
  res.status(201).json(AddApplicationMessageResponse.parse(json(row)));
});

applicationsRouter.post("/applications/:id/documents", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (["approved", "rejected", "cancelled"].includes(app.status)) { res.status(409).json({ error: "Le dossier est clôturé." }); return; }
  const parsed = RequestDocumentUploadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Choisissez un PDF, JPEG ou PNG de 10 Mo maximum." }); return; }
  const uploadUrl = await storage.getObjectEntityUploadURL();
  const [doc] = await db.insert(caseDocuments).values({
    ...parsed.data, name: parsed.data.name.replace(/[^\p{L}\p{N}._ ()-]/gu, "_"),
    applicationId: app.id, ownerId: req.profile!.id, objectPath: storage.normalizeObjectEntityPath(uploadUrl),
  }).returning();
  res.status(201).json(RequestDocumentUploadResponse.parse(json({ document: doc, uploadUrl })));
});

async function documentFor(req: Request, res: Response) {
  const id = String(req.params.id);
  if (!validId.safeParse(id).success) { res.status(404).json({ error: "Document introuvable." }); return; }
  const [doc] = await db.select().from(caseDocuments).where(eq(caseDocuments.id, id));
  if (!doc) { res.status(404).json({ error: "Document introuvable." }); return; }
  if (!await getAuthorized(req, res, doc.applicationId)) return;
  return doc;
}

applicationsRouter.post("/documents/:id/complete", async (req, res) => {
  const doc = await documentFor(req, res); if (!doc) return;
  if (doc.ownerId !== req.profile!.id) { res.status(403).json({ error: "Envoi réservé au déposant." }); return; }
  if (doc.status === "uploaded") { res.json(CompleteDocumentUploadResponse.parse(json(doc))); return; }
  const [app] = await db.select().from(applications).where(eq(applications.id, doc.applicationId));
  if (["approved", "rejected", "cancelled"].includes(app.status)) {
    await removeObject(doc.objectPath);
    await db.delete(caseDocuments).where(eq(caseDocuments.id, doc.id));
    res.status(409).json({ error: "Le dossier est clôturé ; cette pièce ne peut plus être ajoutée." }); return;
  }
  let file;
  try { file = await storage.getObjectEntityFile(doc.objectPath); }
  catch (error) {
    if (error instanceof ObjectNotFoundError) { res.status(409).json({ error: "Le fichier n’a pas encore été envoyé." }); return; }
    throw error;
  }
  const [meta] = await file.getMetadata();
  const uploadedVersion = file.bucket.file(file.name, { generation: meta.generation });
  const chunks: Buffer[] = [];
  for await (const chunk of uploadedVersion.createReadStream({ start: 0, end: 15 })) chunks.push(Buffer.from(chunk));
  const magic = Buffer.concat(chunks);
  const validType = doc.contentType === "application/pdf" ? magic.subarray(0, 5).toString() === "%PDF-" :
    doc.contentType === "image/png" ? magic.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) :
      magic[0] === 255 && magic[1] === 216 && magic[2] === 255;
  if (!validType || Number(meta.size) !== doc.size || Number(meta.size) > 10485760 || meta.contentType !== doc.contentType) {
    await file.delete({ ignoreNotFound: true });
    await db.delete(caseDocuments).where(eq(caseDocuments.id, doc.id));
    res.status(400).json({ error: "Le contenu, le format ou la taille du fichier ne correspond pas à un document accepté." }); return;
  }
  // Move to an immutable server-only key: the temporary signed PUT must not
  // allow a verified document to be overwritten after validation.
  const immutableName = file.name.replace(/\/uploads\/[^/]+$/, `/documents/${randomUUID()}`);
  const immutable = file.bucket.file(immutableName);
  await uploadedVersion.copy(immutable);
  const immutablePath = storage.normalizeObjectEntityPath(`https://storage.googleapis.com/${file.bucket.name}/${immutableName}`);
  const [row] = await db.transaction(async (tx) => {
    const rows = await tx.update(caseDocuments).set({ status: "uploaded", objectPath: immutablePath }).where(eq(caseDocuments.id, doc.id)).returning();
    await tx.insert(caseEvents).values({ applicationId: doc.applicationId, actorId: req.profile!.id, label: "Une pièce justificative a été ajoutée" });
    return rows;
  });
  await uploadedVersion.delete({ ignoreNotFound: true });
  res.json(CompleteDocumentUploadResponse.parse(json(row)));
});

applicationsRouter.get("/documents/:id/download", async (req, res) => {
  const doc = await documentFor(req, res); if (!doc) return;
  if (doc.status !== "uploaded") { res.status(404).json({ error: "Fichier non disponible." }); return; }
  const file = await storage.getObjectEntityFile(doc.objectPath);
  res.setHeader("Content-Type", doc.contentType);
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(doc.name)}`);
  res.setHeader("Content-Security-Policy", "sandbox; default-src 'none'");
  res.setHeader("Cache-Control", "private, no-store");
  file.createReadStream().on("error", () => { if (!res.headersSent) res.status(500).end(); else res.destroy(); }).pipe(res);
});

applicationsRouter.delete("/documents/:id/download", async (req, res) => {
  const doc = await documentFor(req, res); if (!doc) return;
  const [app] = await db.select().from(applications).where(eq(applications.id, doc.applicationId));
  if (!isStaff(req) && ["approved", "rejected", "cancelled"].includes(app.status)) {
    res.status(409).json({ error: "Les documents d’un dossier clôturé ne peuvent plus être modifiés." }); return;
  }
  await removeObject(doc.objectPath);
  await db.delete(caseDocuments).where(eq(caseDocuments.id, doc.id));
  await db.insert(caseEvents).values({ applicationId: doc.applicationId, actorId: req.profile!.id, label: "Une pièce justificative a été supprimée" });
  res.json({ success: true });
});

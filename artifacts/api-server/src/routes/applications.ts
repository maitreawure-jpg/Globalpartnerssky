import { Router, type Request, type Response } from "express";
import { randomUUID } from "node:crypto";
import { and, asc, desc, eq, ilike, ne, or } from "drizzle-orm";
import { z } from "zod/v4";
import { db, applications, caseDocuments, caseMessages, caseEvents, profiles, type ApplicationRecord } from "@workspace/db";
import {
  CreateApplicationBody, CreateApplicationResponse, ListApplicationsResponse, GetApplicationResponse,
  UpdateApplicationBody, UpdateApplicationResponse, SubmitApplicationBody, SubmitApplicationResponse,
  UpdateApplicationStatusBody, UpdateApplicationStatusResponse, AddApplicationMessageBody, AddApplicationMessageResponse,
  RequestDocumentUploadBody, RequestDocumentUploadResponse, CompleteDocumentUploadResponse,
  UpdateMyProfileBody, UpdateMyProfileResponse, SendLoanRequestBody, SendLoanRequestResponse,
} from "@workspace/api-zod";
import { authenticated, isStaff } from "../middlewares/auth";
import { ObjectStorageService, ObjectNotFoundError } from "../lib/objectStorage";

export const applicationsRouter = Router();
applicationsRouter.use(["/applications", "/documents"], authenticated);
const storage = new ObjectStorageService();
const json = <T>(v: T) => JSON.parse(JSON.stringify(v));
const validId = z.uuid();
const statusNames = { draft: "Luonnos", submitted: "Hakemus lähetetty", review: "Tarkistettavana", documents_requested: "Liitteitä pyydetty", approved: "Ei-sopimuksellinen myönteinen lausunto", rejected: "Hakemusta ei otettu vastaan", cancelled: "Hakemus peruttu" };
const submissionCounts = new Map<string, { count: number; expires: number }>();

function withinLoanSubmissionLimit(ip: string): boolean {
  const now = Date.now();
  for (const [key, entry] of submissionCounts) if (entry.expires < now) submissionCounts.delete(key);
  const entry = submissionCounts.get(ip) ?? { count: 0, expires: now + 60 * 60_000 };
  if (entry.count >= 12) return false;
  entry.count += 1;
  submissionCounts.set(ip, entry);
  return true;
}

async function getAuthorized(req: Request, res: Response, id: string): Promise<ApplicationRecord | undefined> {
  if (!validId.safeParse(id).success) { res.status(404).json({ error: "Hakemusta ei löytynyt." }); return; }
  const [app] = await db.select().from(applications).where(eq(applications.id, id));
  const owner = app?.ownerId === req.profile!.id;
  if (!app || (!owner && !(isStaff(req) && app.status !== "draft"))) {
    res.status(404).json({ error: "Hakemusta ei löytynyt." }); return;
  }
  return app;
}

function input(body: unknown, update = false) {
  const normalized = body && typeof body === "object" ? Object.fromEntries(Object.entries(body).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v])) : body;
  return (update ? UpdateApplicationBody : CreateApplicationBody).safeParse(normalized);
}

applicationsRouter.get("/me", authenticated, (req, res) => {
  res.setHeader("Cache-Control", "private, no-store");
  res.json({ id: req.profile!.id, name: req.profile!.name, email: req.profile!.email, phone: req.profile!.phone, role: req.profile!.role });
});

applicationsRouter.patch("/profile", authenticated, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  const parsed = UpdateMyProfileBody.safeParse(req.body);
  if (!parsed.success || !/^[+\d(). -]{8,25}$/.test(parsed.data?.phone ?? "") || (parsed.data?.phone.replace(/\D/g, "").length ?? 0) < 8) {
    res.status(400).json({ error: "Tarkista nimesi ja puhelinnumerosi." });
    return;
  }
  const [profile] = await db.update(profiles).set({
    name: parsed.data.name.trim(),
    phone: parsed.data.phone.trim(),
  }).where(eq(profiles.id, req.profile!.id)).returning();
  if (!profile) { res.status(404).json({ error: "Profiilia ei löytynyt." }); return; }
  req.profile = profile;
  res.json(UpdateMyProfileResponse.parse({
    id: profile.id, name: profile.name, email: profile.email, phone: profile.phone, role: profile.role,
  }));
});

applicationsRouter.post("/loan-requests", authenticated, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  const parsed = SendLoanRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista hakemuksen kentät." }); return; }
  const body = parsed.data;
  if (!body.consent) { res.status(400).json({ error: "Suostumus vaaditaan hakemuksen lähettämiseen." }); return; }
  if (!req.profile!.phone) {
    res.status(400).json({ error: "Täydennä ensin yhteystietosi omassa profiilissasi." });
    return;
  }
  if (!/^[+\d(). -]{8,25}$/.test(body.phone) || body.phone.replace(/\D/g, "").length < 8) {
    res.status(400).json({ error: "Tarkista puhelinnumerosi." });
    return;
  }
  if (body.location === "Muu kunta" && (body.otherLocation?.trim().length ?? 0) < 2) {
    res.status(400).json({ error: "Ilmoita paikkakuntasi." });
    return;
  }
  if (!withinLoanSubmissionLimit(req.ip ?? "unknown")) {
    res.status(429).json({ error: "Liikaa pyyntöjä. Yritä myöhemmin uudelleen." });
    return;
  }

  const [prior] = await db.select().from(applications).where(and(
    eq(applications.ownerId, req.profile!.id),
    eq(applications.submissionKey, body.submissionKey),
  )).limit(1);
  if (prior) {
    const samePayload = prior.applicantName === body.name.trim()
      && prior.phone === body.phone.trim()
      && prior.amount === body.loanAmount
      && prior.income === body.salaryAmount;
    if (!samePayload) { res.status(409).json({ error: "Hakemuksen lähetysavain on jo käytössä. Päivitä sivu ja yritä uudelleen." }); return; }
    res.status(201).json(SendLoanRequestResponse.parse(json(prior)));
    return;
  }

  const nameParts = body.name.trim().split(/\s+/);
  const employment = {
    private_sector: "Yksityinen sektori",
    public_sector: "Julkinen sektori",
    self_employed: "Yrittäjä / freelancer",
  }[body.employmentType];
  const location = body.location === "Muu kunta" ? body.otherLocation!.trim() : body.location;
  try {
    const application = await db.transaction(async (tx) => {
      const [row] = await tx.insert(applications).values({
        reference: `GP-${randomUUID().slice(0, 8).toUpperCase()}`,
        ownerId: req.profile!.id,
        email: body.email?.trim().toLowerCase() || req.profile!.email,
        product: body.loanType === "personal" ? "Henkilökohtainen laina" : "Yrityslaina",
        amount: body.loanAmount,
        months: null,
        firstName: nameParts[0],
        lastName: nameParts.length > 1 ? nameParts.slice(1).join(" ") : null,
        phone: body.phone.trim(),
        income: body.salaryAmount,
        charges: null,
        employment,
        housing: null,
        applicantName: body.name.trim(),
        loanType: body.loanType,
        jobTitle: body.jobTitle?.trim() || null,
        location,
        salaryMethod: body.salaryMethod,
        submissionKey: body.submissionKey,
        status: "submitted",
        consentAt: new Date(),
        updatedAt: new Date(),
      }).onConflictDoNothing().returning();
      if (!row) return undefined;
      await tx.insert(caseEvents).values({
        applicationId: row.id,
        actorId: req.profile!.id,
        label: "Hakemus vastaanotettu ja kirjattu suojattuun käsittelyjonoon",
      });
      return row;
    });
    if (application) {
      res.status(201).json(SendLoanRequestResponse.parse(json(application)));
      return;
    }
  } catch (error) {
    req.log.warn({ errorType: error instanceof Error ? error.name : "UnknownError" }, "Could not save loan application.");
  }
  const [duplicate] = await db.select().from(applications).where(and(
    eq(applications.ownerId, req.profile!.id),
    eq(applications.submissionKey, body.submissionKey),
  )).limit(1);
  if (duplicate && duplicate.applicantName === body.name.trim() && duplicate.phone === body.phone.trim()
    && duplicate.amount === body.loanAmount && duplicate.income === body.salaryAmount) {
    res.status(201).json(SendLoanRequestResponse.parse(json(duplicate)));
    return;
  }
  res.status(409).json({ error: "Hakemuksen tallennus ei onnistunut. Tarkista tiedot ja yritä uudelleen." });
});

applicationsRouter.use(["/applications", "/documents"], (_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

applicationsRouter.get("/applications", async (req, res) => {
  const staff = isStaff(req);
  const base = staff ? or(ne(applications.status, "draft"), eq(applications.ownerId, req.profile!.id)) : eq(applications.ownerId, req.profile!.id);
  const status = String(req.query.status ?? "");
  if (status && !(status in statusNames)) { res.status(400).json({ error: "Virheellinen tila." }); return; }
  const query = String(req.query.q ?? "").trim().slice(0, 150).replace(/[%_]/g, "\\$&");
  const rows = await db.select().from(applications).where(and(base,
    status ? eq(applications.status, status as ApplicationRecord["status"]) : undefined,
    query ? or(ilike(applications.reference, `%${query}%`), ilike(applications.firstName, `%${query}%`), ilike(applications.lastName, `%${query}%`)) : undefined,
  )).orderBy(desc(applications.updatedAt));
  res.json(ListApplicationsResponse.parse(json(rows)));
});

applicationsRouter.post("/applications", async (req, res) => {
  const parsed = input(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Virheelliset hakemustiedot." }); return; }
  const app = await db.transaction(async (tx) => {
    const [row] = await tx.insert(applications).values({
      ...parsed.data, reference: `GP-${randomUUID().slice(0, 8).toUpperCase()}`, ownerId: req.profile!.id, email: req.profile!.email,
    }).returning();
    await tx.insert(caseEvents).values({ applicationId: row.id, actorId: req.profile!.id, label: "Luonnos tallennettu" });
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
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Vain luonnostasi voi muokata." }); return; }
  const parsed = input(req.body, true);
  if (!parsed.success) { res.status(400).json({ error: "Virheelliset hakemustiedot." }); return; }
  const [row] = await db.update(applications).set({ ...parsed.data, updatedAt: new Date() })
    .where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
  if (!row) { res.status(409).json({ error: "Hakemusta on muutettu. Päivitä sivu." }); return; }
  res.json(UpdateApplicationResponse.parse(json(row)));
});

async function removeObject(path: string) {
  try { const file = await storage.getObjectEntityFile(path); await file.delete({ ignoreNotFound: true }); }
  catch (error) { if (!(error instanceof ObjectNotFoundError)) throw error; }
}

applicationsRouter.delete("/applications/:id", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Vain luonnoksen voi poistaa; lähetetyn hakemuksen voi peruuttaa." }); return; }
  const docs = await db.select().from(caseDocuments).where(eq(caseDocuments.applicationId, app.id));
  for (const doc of docs) await removeObject(doc.objectPath);
  const removed = await db.delete(applications).where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
  if (!removed.length) { res.status(409).json({ error: "Hakemuksen tila on muuttunut." }); return; }
  res.json({ success: true });
});

applicationsRouter.post("/applications/:id/submit", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (app.ownerId !== req.profile!.id || app.status !== "draft") { res.status(409).json({ error: "Tätä hakemusta ei voi lähettää." }); return; }
  const parsed = SubmitApplicationBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.consent) { res.status(400).json({ error: "Sinun on hyväksyttävä lähetys manuaalista tarkistusta varten." }); return; }
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx.update(applications).set({ status: "submitted", consentAt: new Date(), updatedAt: new Date() })
      .where(and(eq(applications.id, app.id), eq(applications.status, "draft"))).returning();
    if (row) await tx.insert(caseEvents).values({ applicationId: app.id, actorId: req.profile!.id, label: "Hakemus lähetetty manuaaliseen tarkistukseen — ei rahoitussitoumusta" });
    return row;
  });
  if (!updated) { res.status(409).json({ error: "Hakemus on jo lähetetty." }); return; }
  res.json(SubmitApplicationResponse.parse(json(updated)));
});

applicationsRouter.patch("/applications/:id/status", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  const parsed = UpdateApplicationStatusBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Virheellinen tila." }); return; }
  const { status, reason } = parsed.data;
  const active = ["draft", "submitted", "review", "documents_requested"].includes(app.status);
  if (!active || status === "draft" || status === "submitted" || status === app.status ||
      (!isStaff(req) && status !== "cancelled") || (app.status === "draft" && status !== "cancelled")) {
    res.status(409).json({ error: "Tämä toiminto ei ole sallittu." }); return;
  }
  const updated = await db.transaction(async (tx) => {
    const [row] = await tx.update(applications).set({ status, updatedAt: new Date() })
      .where(and(eq(applications.id, app.id), eq(applications.status, app.status))).returning();
    if (row) await tx.insert(caseEvents).values({
      applicationId: app.id, actorId: req.profile!.id, label: statusNames[status] + (reason?.trim() ? ` : ${reason.trim()}` : ""),
    });
    return row;
  });
  if (!updated) { res.status(409).json({ error: "Tila on muuttunut. Päivitä." }); return; }
  res.json(UpdateApplicationStatusResponse.parse(json(updated)));
});

applicationsRouter.post("/applications/:id/messages", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (!isStaff(req) && ["approved", "rejected", "cancelled"].includes(app.status)) {
    res.status(409).json({ error: "Tämän hakemuksen viestipalvelu on suljettu." }); return;
  }
  const parsed = AddApplicationMessageBody.safeParse(req.body);
  if (!parsed.success || !parsed.data.text.trim()) { res.status(400).json({ error: "Kirjoita viesti." }); return; }
  if (parsed.data.internal && !isStaff(req)) { res.status(403).json({ error: "Sisäiset muistiinpanot ovat vain tiimille." }); return; }
  const requestedText = parsed.data.text.trim();
  const internal = parsed.data.internal ?? false;
  const clientMessageId = parsed.data.clientMessageId ?? randomUUID();
  const row = await db.transaction(async (tx) => {
    const [created] = await tx.insert(caseMessages).values({
      applicationId: app.id, senderId: req.profile!.id,
      clientMessageId,
      senderName: isStaff(req) ? "Globalpartnersky-tiimi" : `${app.firstName} ${app.lastName}`,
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
    res.status(409).json({ error: "Tämä lähetysviite on jo käytetty toisessa viestissä." }); return;
  }
  res.status(201).json(AddApplicationMessageResponse.parse(json(row)));
});

applicationsRouter.post("/applications/:id/documents", async (req, res) => {
  const app = await getAuthorized(req, res, String(req.params.id)); if (!app) return;
  if (["approved", "rejected", "cancelled"].includes(app.status)) { res.status(409).json({ error: "Hakemus on suljettu." }); return; }
  const parsed = RequestDocumentUploadBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Valitse enintään 10 Mt:n kokoinen PDF, JPEG tai PNG." }); return; }
  const uploadUrl = await storage.getObjectEntityUploadURL();
  const [doc] = await db.insert(caseDocuments).values({
    ...parsed.data, name: parsed.data.name.replace(/[^\p{L}\p{N}._ ()-]/gu, "_"),
    applicationId: app.id, ownerId: req.profile!.id, objectPath: storage.normalizeObjectEntityPath(uploadUrl),
  }).returning();
  res.status(201).json(RequestDocumentUploadResponse.parse(json({ document: doc, uploadUrl })));
});

async function documentFor(req: Request, res: Response) {
  const id = String(req.params.id);
  if (!validId.safeParse(id).success) { res.status(404).json({ error: "Asiakirjaa ei löytynyt." }); return; }
  const [doc] = await db.select().from(caseDocuments).where(eq(caseDocuments.id, id));
  if (!doc) { res.status(404).json({ error: "Asiakirjaa ei löytynyt." }); return; }
  if (!await getAuthorized(req, res, doc.applicationId)) return;
  return doc;
}

applicationsRouter.post("/documents/:id/complete", async (req, res) => {
  const doc = await documentFor(req, res); if (!doc) return;
  if (doc.ownerId !== req.profile!.id) { res.status(403).json({ error: "Vain hakija voi lähettää tiedostoja." }); return; }
  if (doc.status === "uploaded") { res.json(CompleteDocumentUploadResponse.parse(json(doc))); return; }
  const [app] = await db.select().from(applications).where(eq(applications.id, doc.applicationId));
  if (["approved", "rejected", "cancelled"].includes(app.status)) {
    await removeObject(doc.objectPath);
    await db.delete(caseDocuments).where(eq(caseDocuments.id, doc.id));
    res.status(409).json({ error: "Hakemus on suljettu; tätä liitettä ei voi enää lisätä." }); return;
  }
  let file;
  try { file = await storage.getObjectEntityFile(doc.objectPath); }
  catch (error) {
    if (error instanceof ObjectNotFoundError) { res.status(409).json({ error: "Tiedostoa ei ole vielä lähetetty." }); return; }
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
    res.status(400).json({ error: "Tiedoston sisältö, muoto tai koko ei vastaa hyväksyttyä asiakirjaa." }); return;
  }
  // Move to an immutable server-only key: the temporary signed PUT must not
  // allow a verified document to be overwritten after validation.
  const immutableName = file.name.replace(/\/uploads\/[^/]+$/, `/documents/${randomUUID()}`);
  const immutable = file.bucket.file(immutableName);
  await uploadedVersion.copy(immutable);
  const immutablePath = storage.normalizeObjectEntityPath(`https://storage.googleapis.com/${file.bucket.name}/${immutableName}`);
  const [row] = await db.transaction(async (tx) => {
    const rows = await tx.update(caseDocuments).set({ status: "uploaded", objectPath: immutablePath }).where(eq(caseDocuments.id, doc.id)).returning();
    await tx.insert(caseEvents).values({ applicationId: doc.applicationId, actorId: req.profile!.id, label: "Liite lisätty" });
    return rows;
  });
  await uploadedVersion.delete({ ignoreNotFound: true });
  res.json(CompleteDocumentUploadResponse.parse(json(row)));
});

applicationsRouter.get("/documents/:id/download", async (req, res) => {
  const doc = await documentFor(req, res); if (!doc) return;
  if (doc.status !== "uploaded") { res.status(404).json({ error: "Tiedosto ei saatavilla." }); return; }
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
    res.status(409).json({ error: "Suljetun hakemuksen asiakirjoja ei voi enää muokata." }); return;
  }
  await removeObject(doc.objectPath);
  await db.delete(caseDocuments).where(eq(caseDocuments.id, doc.id));
  await db.insert(caseEvents).values({ applicationId: doc.applicationId, actorId: req.profile!.id, label: "Liite poistettu" });
  res.json({ success: true });
});

import { Router } from "express";
import { randomUUID } from "node:crypto";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import {
  db,
  publicIntakeFiles,
  publicIntakes,
} from "@workspace/db";
import {
  CompletePublicIntakeUploadParams,
  CompletePublicIntakeUploadResponse,
  CreatePublicIntakeBody,
  CreatePublicIntakeResponse,
  ListPublicIntakesResponse,
  RequestPublicIntakeUploadBody,
  RequestPublicIntakeUploadResponse,
} from "@workspace/api-zod";
import { adminOnly, authenticated } from "../middlewares/auth";
import { ObjectNotFoundError, ObjectStorageService } from "../lib/objectStorage";

export const publicIntakesRouter = Router();
const storage = new ObjectStorageService();
const MAX_FILES = 5;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
const validUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const rateCounts = new Map<string, { count: number; expires: number }>();

const json = <T>(value: T) => JSON.parse(JSON.stringify(value));

function withinLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  for (const [item, entry] of rateCounts) {
    if (entry.expires <= now) rateCounts.delete(item);
  }
  const entry = rateCounts.get(key) ?? { count: 0, expires: now + windowMs };
  if (entry.count >= limit) return false;
  entry.count += 1;
  rateCounts.set(key, entry);
  return true;
}

function validName(value: string): boolean {
  return /^[\p{L}\p{N}][\p{L}\p{N} .’'-]{0,79}$/u.test(value.trim());
}

publicIntakesRouter.post("/public-intakes/uploads", async (req, res): Promise<void> => {
  const parsed = RequestPublicIntakeUploadBody.safeParse(req.body);
  if (!parsed.success || !validUuid.test(parsed.data.submissionKey) || !allowedTypes.has(parsed.data.contentType)) {
    res.status(400).json({ error: "Valitse enintään 10 Mt:n PDF-, JPG- tai PNG-tiedosto." });
    return;
  }
  const body = parsed.data;
  if (!withinLimit(`upload:${req.ip ?? "unknown"}`, 30, 60 * 60_000)) {
    res.status(429).json({ error: "Liian monta tiedostoa. Yritä myöhemmin uudelleen." });
    return;
  }

  const [existingIntake] = await db.select({ id: publicIntakes.id })
    .from(publicIntakes).where(eq(publicIntakes.submissionKey, body.submissionKey)).limit(1);
  if (existingIntake) {
    res.status(409).json({ error: "Tämä lähetys on jo vastaanotettu." });
    return;
  }
  const currentFiles = await db.select({ id: publicIntakeFiles.id })
    .from(publicIntakeFiles).where(eq(publicIntakeFiles.submissionKey, body.submissionKey));
  if (currentFiles.length >= MAX_FILES) {
    res.status(400).json({ error: "Voit liittää enintään viisi tiedostoa." });
    return;
  }

  const uploadUrl = await storage.getObjectEntityUploadURL();
  const safeName = body.name.trim().replace(/[^\p{L}\p{N}._ ()-]/gu, "_").slice(0, 150) || "tiedosto";
  const [file] = await db.insert(publicIntakeFiles).values({
    submissionKey: body.submissionKey,
    name: safeName,
    contentType: body.contentType,
    size: body.size,
    objectPath: storage.normalizeObjectEntityPath(uploadUrl),
  }).returning();
  res.status(201).json(RequestPublicIntakeUploadResponse.parse(json({ file, uploadUrl })));
});

publicIntakesRouter.post("/public-intakes/uploads/:id/complete", async (req, res): Promise<void> => {
  const params = CompletePublicIntakeUploadParams.safeParse(req.params);
  if (!params.success) { res.status(404).json({ error: "Tiedostoa ei löytynyt." }); return; }
  const [record] = await db.select().from(publicIntakeFiles)
    .where(eq(publicIntakeFiles.id, params.data.id)).limit(1);
  if (!record) { res.status(404).json({ error: "Tiedostoa ei löytynyt." }); return; }
  if (record.status === "uploaded") {
    res.json(CompletePublicIntakeUploadResponse.parse(json(record)));
    return;
  }

  let file;
  try { file = await storage.getObjectEntityFile(record.objectPath); }
  catch (error) {
    if (error instanceof ObjectNotFoundError) {
      res.status(409).json({ error: "Tiedoston lähetys ei ole valmis." });
      return;
    }
    throw error;
  }
  const [meta] = await file.getMetadata();
  const chunks: Buffer[] = [];
  for await (const chunk of file.createReadStream({ start: 0, end: 15 })) chunks.push(Buffer.from(chunk));
  const magic = Buffer.concat(chunks);
  const validContent = record.contentType === "application/pdf" ? magic.subarray(0, 5).toString() === "%PDF-" :
    record.contentType === "image/png" ? magic.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) :
      magic[0] === 255 && magic[1] === 216 && magic[2] === 255;
  if (!validContent || Number(meta.size) !== record.size || Number(meta.size) > MAX_FILE_SIZE || meta.contentType !== record.contentType) {
    await file.delete({ ignoreNotFound: true });
    await db.delete(publicIntakeFiles).where(eq(publicIntakeFiles.id, record.id));
    res.status(400).json({ error: "Tiedoston sisältö, muoto tai koko ei vastaa hyväksyttyä tiedostoa." });
    return;
  }

  const immutableName = file.name.replace(/\/uploads\/[^/]+$/, `/documents/${randomUUID()}`);
  const immutable = file.bucket.file(immutableName);
  await file.copy(immutable);
  const objectPath = storage.normalizeObjectEntityPath(`https://storage.googleapis.com/${file.bucket.name}/${immutableName}`);
  const [updated] = await db.update(publicIntakeFiles)
    .set({ status: "uploaded", objectPath })
    .where(eq(publicIntakeFiles.id, record.id))
    .returning();
  await file.delete({ ignoreNotFound: true });
  res.json(CompletePublicIntakeUploadResponse.parse(json(updated)));
});

publicIntakesRouter.post("/public-intakes", async (req, res): Promise<void> => {
  const normalized = req.body && typeof req.body === "object"
    ? Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]))
    : req.body;
  const parsed = CreatePublicIntakeBody.safeParse(normalized);
  if (!parsed.success || !validUuid.test(parsed.data.submissionKey) || !validName(parsed.data.firstName) || !validName(parsed.data.lastName)) {
    res.status(400).json({ error: "Tarkista etu- ja sukunimi." });
    return;
  }
  if (!withinLimit(`submit:${req.ip ?? "unknown"}`, 8, 60 * 60_000)) {
    res.status(429).json({ error: "Liian monta lähetystä. Yritä myöhemmin uudelleen." });
    return;
  }
  const { firstName, lastName, submissionKey } = parsed.data;
  const [prior] = await db.select().from(publicIntakes)
    .where(eq(publicIntakes.submissionKey, submissionKey)).limit(1);
  if (prior) {
    if (prior.firstName !== firstName || prior.lastName !== lastName) {
      res.status(409).json({ error: "Lähetysavainta ei voi käyttää toiseen lomakkeeseen." });
      return;
    }
    res.status(201).json(CreatePublicIntakeResponse.parse(json({
      id: prior.id, message: "Tiedot vastaanotettiin.", createdAt: prior.createdAt,
    })));
    return;
  }

  const uploads = await db.select().from(publicIntakeFiles)
    .where(and(eq(publicIntakeFiles.submissionKey, submissionKey), isNull(publicIntakeFiles.intakeId)));
  if (uploads.length < 1 || uploads.length > MAX_FILES || uploads.some((item) => item.status !== "uploaded")) {
    res.status(400).json({ error: "Liitä ja lähetä vähintään yksi tiedosto ennen lomakkeen lähettämistä." });
    return;
  }
  try {
    const [intake] = await db.transaction(async (tx) => {
      const created = await tx.insert(publicIntakes).values({ submissionKey, firstName, lastName }).returning();
      await tx.update(publicIntakeFiles).set({ intakeId: created[0].id })
        .where(and(eq(publicIntakeFiles.submissionKey, submissionKey), isNull(publicIntakeFiles.intakeId)));
      return created;
    });
    res.status(201).json(CreatePublicIntakeResponse.parse(json({
      id: intake.id, message: "Tiedot vastaanotettiin.", createdAt: intake.createdAt,
    })));
  } catch {
    const [duplicate] = await db.select().from(publicIntakes)
      .where(eq(publicIntakes.submissionKey, submissionKey)).limit(1);
    if (!duplicate || duplicate.firstName !== firstName || duplicate.lastName !== lastName) {
      res.status(409).json({ error: "Lähetystä ei voitu tallentaa. Yritä uudelleen samalla sivulla." });
      return;
    }
    res.status(201).json(CreatePublicIntakeResponse.parse(json({
      id: duplicate.id, message: "Tiedot vastaanotettiin.", createdAt: duplicate.createdAt,
    })));
  }
});

publicIntakesRouter.use("/team/public-intakes", authenticated, adminOnly);

publicIntakesRouter.get("/team/public-intakes", async (_req, res): Promise<void> => {
  const intakes = await db.select().from(publicIntakes).orderBy(desc(publicIntakes.createdAt));
  const ids = intakes.map((item) => item.id);
  const files = ids.length
    ? await db.select().from(publicIntakeFiles).where(inArray(publicIntakeFiles.intakeId, ids))
    : [];
  const fileMap = new Map<string, typeof files>();
  for (const file of files) {
    if (!file.intakeId) continue;
    fileMap.set(file.intakeId, [...(fileMap.get(file.intakeId) ?? []), file]);
  }
  const result = intakes.map((item) => ({
    id: item.id,
    firstName: item.firstName,
    lastName: item.lastName,
    status: item.status,
    createdAt: item.createdAt,
    files: (fileMap.get(item.id) ?? []).map(({ id, name, contentType, size, status, createdAt }) => ({
      id, name, contentType, size, status, createdAt,
    })),
  }));
  res.setHeader("Cache-Control", "private, no-store");
  res.json(ListPublicIntakesResponse.parse(json(result)));
});

publicIntakesRouter.get("/team/public-intakes/:id/files/:fileId", async (req, res): Promise<void> => {
  const id = String(req.params.id);
  const fileId = String(req.params.fileId);
  if (!validUuid.test(id) || !validUuid.test(fileId)) { res.status(404).json({ error: "Tiedostoa ei löytynyt." }); return; }
  const [record] = await db.select().from(publicIntakeFiles)
    .where(and(eq(publicIntakeFiles.id, fileId), eq(publicIntakeFiles.intakeId, id), eq(publicIntakeFiles.status, "uploaded")))
    .limit(1);
  if (!record) { res.status(404).json({ error: "Tiedostoa ei löytynyt." }); return; }
  const file = await storage.getObjectEntityFile(record.objectPath);
  res.setHeader("Content-Type", record.contentType);
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(record.name)}`);
  res.setHeader("Content-Security-Policy", "sandbox; default-src 'none'");
  res.setHeader("Cache-Control", "private, no-store");
  file.createReadStream().on("error", () => { if (!res.headersSent) res.status(500).end(); else res.destroy(); }).pipe(res);
});


import { Router, type Request, type Response, type RequestHandler } from "express";
import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod/v4";
import { db, profiles, authCredentials, authSessions } from "@workspace/db";
import { clerkClient, getAuth } from "@clerk/express";
import { authenticated } from "../middlewares/auth";
import { createSessionToken, databaseErrorCode, databaseFailureKind, hashPassword, hashSessionToken, PASSWORD_RULE, sessionExpiry, verifyPassword } from "../lib/passwordAuth";

export const authenticationRouter = Router();
const COOKIE_NAME = "klfin_session";
const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z.string().regex(PASSWORD_RULE, "Salasanan on oltava vähintään 8 merkkiä pitkä ja sisältää kirjain ja numero.");

const limits = new Map<string, { count: number; expiresAt: number }>();

authenticationRouter.use("/auth", async (req, res, next) => {
  try {
    await db.select({ id: authSessions.id }).from(authSessions).limit(0);
    await db.select({ userId: authCredentials.userId }).from(authCredentials).limit(0);
    next();
  } catch (error) {
    const code = databaseErrorCode(error);
    req.log.warn({
      dbCode: code ?? "unavailable",
      failureKind: databaseFailureKind(error),
      errorType: error instanceof Error ? error.name : "UnknownError",
    }, "Password-auth database is not ready.");
    res.status(503).json({ error: "Salasanalla kirjautumista ei ole vielä aktivoitu tähän kantaan. Yritä myöhemmin." });
  }
});

function rateLimited(req: Request, key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  for (const [entryKey, entry] of limits) if (entry.expiresAt <= now) limits.delete(entryKey);
  if (limits.size > 10_000) limits.clear();
  const id = `${req.ip ?? "unknown"}:${key}`;
  const entry = limits.get(id);
  if (!entry || entry.expiresAt <= now) {
    limits.set(id, { count: 1, expiresAt: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

function cookieOptions(req: Request) {
  return { httpOnly: true, secure: req.secure, sameSite: "lax" as const, path: "/", maxAge: 30 * 24 * 60 * 60 * 1000 };
}

async function issueSession(req: Request, res: Response, userId: string): Promise<void> {
  const token = createSessionToken();
  await db.insert(authSessions).values({
    id: randomUUID(), userId, tokenHash: hashSessionToken(token), expiresAt: sessionExpiry(),
  });
  res.cookie(COOKIE_NAME, token, cookieOptions(req));
}

function profileResponse(profile: { id: string; name: string; email: string; phone: string | null; role: string }) {
  return { id: profile.id, name: profile.name, email: profile.email, phone: profile.phone, role: profile.role };
}

const legacyClerkAccountOnly: RequestHandler = async (req, res, next) => {
  const userId = getAuth(req).userId;
  if (!userId) {
    res.status(401).json({ error: "Kirjaudu vanhalle tilillesi suorittaaksesi siirron." });
    return;
  }

  let [profile] = await db.select().from(profiles).where(eq(profiles.id, userId)).limit(1);
  const allowed = (process.env.GLOBALPARTNERSKY_ADMIN_EMAILS ?? "").split(",").map((value) => value.trim().toLowerCase()).filter(Boolean);
  if (!profile || (allowed.includes(profile.email.toLowerCase()) && !profile.adminBootstrapApplied)) {
    const user = await clerkClient.users.getUser(userId);
    const primary = user.emailAddresses.find((entry) => entry.id === user.primaryEmailAddressId && entry.verification?.status === "verified");
    if (!primary) {
      if (!profile) { res.status(404).json({ error: "Tähän tiliin ei liity vanhaa profiilia. Ota yhteyttä Globalpartnerskyn tiimiin." }); return; }
    } else {
      const email = primary.emailAddress.toLowerCase();
      if (allowed.includes(email)) {
        const [existingEmailProfile] = await db.select().from(profiles).where(sql`lower(${profiles.email}) = ${email}`).limit(1);
        if (existingEmailProfile) {
          [profile] = await db.update(profiles).set({ role: "admin", adminBootstrapApplied: true })
            .where(eq(profiles.id, existingEmailProfile.id)).returning();
        } else {
          [profile] = await db.insert(profiles).values({
            id: userId,
            email,
            name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Globalpartnersky-asiakas",
            role: "admin",
            adminBootstrapApplied: true,
          }).onConflictDoUpdate({
            target: profiles.id,
            set: { email, role: "admin", adminBootstrapApplied: true },
          }).returning();
        }
      }
    }
  }
  if (!profile) {
    res.status(404).json({ error: "Tähän tiliin ei liity vanhaa profiilia. Ota yhteyttä Globalpartnerskyn tiimiin." });
    return;
  }

  // Keep the original profile ID and role. Dossiers remain attached to this profile.
  req.profile = profile;
  next();
};

authenticationRouter.post("/auth/signup", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  if (rateLimited(req, "signup", 8, 60 * 60_000)) {
    res.status(429).json({ error: "Liikaa yrityksiä. Yritä myöhemmin uudelleen." });
    return;
  }
  const body = z.object({
    name: z.string().trim().min(2).max(120),
    email: emailSchema,
    password: passwordSchema,
  }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.issues[0]?.message ?? "Tarkista syöttämäsi tiedot." });
    return;
  }
  const { name, email, password } = body.data;
  const [existingCredential] = await db.select({ userId: authCredentials.userId }).from(authCredentials).where(eq(authCredentials.email, email)).limit(1);
  if (existingCredential) {
    res.status(409).json({ error: "Tällä sähköpostiosoitteella on jo tili. Kirjaudu sisään tai ota yhteyttä tiimiin pääsyn palauttamiseksi." });
    return;
  }
  const [legacyProfile] = await db.select({ id: profiles.id }).from(profiles)
    .where(sql`lower(${profiles.email}) = ${email}`).limit(1);
  if (legacyProfile) {
    res.status(409).json({ error: "Tämä osoite on jo liitetty vanhaan tiliin. Käytä tilin siirtoa säilyttääksesi hakemuksesi." });
    return;
  }

  try {
    const userId = `kl_${randomUUID()}`;
    const passwordHash = await hashPassword(password);
    const profile = await db.transaction(async (tx) => {
      const [createdProfile] = await tx.insert(profiles).values({
        id: userId, email, name, role: "client", adminBootstrapApplied: false,
      }).returning();
      await tx.insert(authCredentials).values({ userId, email, passwordHash });
      return createdProfile;
    });
    await issueSession(req, res, profile.id);
    res.status(201).json(profileResponse(profile));
  } catch (error) {
    req.log.warn({ errorType: error instanceof Error ? error.name : "UnknownError" }, "Account registration failed");
    res.status(409).json({ error: "Tilin luominen näillä tiedoilla ei onnistunut. Tarkista sähköpostiosoite tai ota yhteyttä tiimiin." });
  }
});

authenticationRouter.post("/auth/login", async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  if (rateLimited(req, "login", 10, 15 * 60_000)) {
    res.status(429).json({ error: "Liikaa yrityksiä. Yritä uudelleen muutaman minuutin kuluttua." });
    return;
  }
  const body = z.object({ email: emailSchema, password: z.string().min(1).max(128) }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Virheellinen sähköpostiosoite tai salasana." });
    return;
  }
  const [account] = await db.select().from(authCredentials).where(eq(authCredentials.email, body.data.email)).limit(1);
  if (!account || !(await verifyPassword(body.data.password, account.passwordHash))) {
    res.status(401).json({ error: "Virheellinen sähköpostiosoite tai salasana." });
    return;
  }
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, account.userId)).limit(1);
  if (!profile) {
    res.status(401).json({ error: "Virheellinen sähköpostiosoite tai salasana." });
    return;
  }
  await issueSession(req, res, profile.id);
  res.json(profileResponse(profile));
});

authenticationRouter.post("/auth/logout", async (req, res): Promise<void> => {
  const token = req.cookies?.[COOKIE_NAME];
  if (typeof token === "string") {
    await db.delete(authSessions).where(eq(authSessions.tokenHash, hashSessionToken(token)));
  }
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: req.secure, sameSite: "lax", path: "/" });
  res.status(204).end();
});

authenticationRouter.post("/auth/upgrade", legacyClerkAccountOnly, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  if (rateLimited(req, "upgrade", 10, 15 * 60_000)) {
    res.status(429).json({ error: "Liikaa yrityksiä. Yritä uudelleen muutaman minuutin kuluttua." });
    return;
  }
  const body = z.object({ password: passwordSchema }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.issues[0]?.message ?? "Tarkista salasana." });
    return;
  }
  const email = req.profile!.email.toLowerCase();
  const [existing] = await db.select({ userId: authCredentials.userId }).from(authCredentials)
    .where(eq(authCredentials.userId, req.profile!.id)).limit(1);
  if (existing) {
    await issueSession(req, res, req.profile!.id);
    res.json(profileResponse(req.profile!));
    return;
  }
  const [emailOwner] = await db.select({ userId: authCredentials.userId }).from(authCredentials)
    .where(eq(authCredentials.email, email)).limit(1);
  if (emailOwner && emailOwner.userId !== req.profile!.id) {
    res.status(409).json({ error: "Osoite on jo toisen tilin käytössä. Ota yhteyttä tiimiin." });
    return;
  }
  const [credential] = await db.insert(authCredentials).values({
    userId: req.profile!.id, email, passwordHash: await hashPassword(body.data.password),
  }).onConflictDoNothing().returning({ userId: authCredentials.userId });
  if (!credential) {
    const [sameAccount] = await db.select({ userId: authCredentials.userId }).from(authCredentials)
      .where(eq(authCredentials.userId, req.profile!.id)).limit(1);
    if (sameAccount) {
      await issueSession(req, res, req.profile!.id);
      res.json(profileResponse(req.profile!));
      return;
    }
    res.status(409).json({ error: "Osoite on jo toisen tilin käytössä. Ota yhteyttä tiimiin." });
    return;
  }
  await issueSession(req, res, req.profile!.id);
  res.status(201).json(profileResponse(req.profile!));
});

authenticationRouter.post("/auth/change-password", authenticated, async (req, res): Promise<void> => {
  res.setHeader("Cache-Control", "private, no-store");
  const body = z.object({ currentPassword: z.string().min(1).max(128), newPassword: passwordSchema }).safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.issues[0]?.message ?? "Tarkista syötetyt kentät." });
    return;
  }
  const [account] = await db.select().from(authCredentials).where(eq(authCredentials.userId, req.profile!.id)).limit(1);
  if (!account || !(await verifyPassword(body.data.currentPassword, account.passwordHash))) {
    res.status(401).json({ error: "Nykyinen salasana on väärä." });
    return;
  }
  await db.update(authCredentials).set({ passwordHash: await hashPassword(body.data.newPassword), updatedAt: new Date() })
    .where(and(eq(authCredentials.userId, req.profile!.id), eq(authCredentials.email, account.email)));
  res.status(204).end();
});

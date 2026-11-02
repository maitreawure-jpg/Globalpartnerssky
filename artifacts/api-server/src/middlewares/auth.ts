import type { Request, Response, NextFunction } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { db, profiles, authSessions, type ProfileRecord } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { databaseErrorCode, hashSessionToken } from "../lib/passwordAuth";

declare global {
  namespace Express {
    interface Request { profile?: ProfileRecord }
  }
}

export const isStaff = (req: Request) => req.profile?.role === "admin" || req.profile?.role === "staff";

export async function authenticated(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.klfin_session;
    if (typeof token === "string" && token.length >= 40 && token.length <= 100) {
      try {
        const [session] = await db.select().from(authSessions).where(eq(authSessions.tokenHash, hashSessionToken(token))).limit(1);
        if (session && session.expiresAt > new Date()) {
          const [profile] = await db.select().from(profiles).where(eq(profiles.id, session.userId)).limit(1);
          if (profile) {
            req.profile = profile;
            next();
            return;
          }
        }
      } catch (error) {
        if (databaseErrorCode(error) !== "42P01") throw error;
        req.log.warn("Password-auth schema is not installed; using the legacy session path.");
      }
    }
    const userId = getAuth(req).userId;
    if (!userId) { res.status(401).json({ error: "Kirjaudu sisään jatkaaksesi." }); return; }
    let [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
    const allowed = (process.env.GLOBALPARTNERSKY_ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!profile || (allowed.includes(profile.email.toLowerCase()) && !profile.adminBootstrapApplied)) {
      const user = await clerkClient.users.getUser(userId);
      const primary = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId && e.verification?.status === "verified");
      if (!primary) { res.status(403).json({ error: "Vahvistettu sähköpostiosoite vaaditaan." }); return; }
      const email = primary.emailAddress.toLowerCase();
      const isAllowlistedAdmin = allowed.includes(email);
      if (isAllowlistedAdmin) {
        const [existingEmailProfile] = await db.select().from(profiles)
          .where(sql`lower(${profiles.email}) = ${email}`).limit(1);
        if (existingEmailProfile) {
          [profile] = await db.update(profiles)
            .set({ role: "admin", adminBootstrapApplied: true })
            .where(eq(profiles.id, existingEmailProfile.id)).returning();
        }
      }
      if (!profile) {
        [profile] = await db.insert(profiles).values({
          id: userId,
          email,
          name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Globalpartnersky-asiakas",
          role: isAllowlistedAdmin ? "admin" : "client",
          adminBootstrapApplied: isAllowlistedAdmin,
        }).onConflictDoUpdate({
          target: profiles.id,
          set: {
            email,
            role: isAllowlistedAdmin ? "admin" : "client",
            adminBootstrapApplied: isAllowlistedAdmin,
          },
        }).returning();
      }
    }
    req.profile = profile;
    next();
  } catch (error) { next(error); }
}

export function staffOnly(req: Request, res: Response, next: NextFunction) {
  if (!isStaff(req)) { res.status(403).json({ error: "Tämä näkymä on vain valtuutetun tiimin käytössä." }); return; }
  next();
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (req.profile?.role !== "admin") { res.status(403).json({ error: "Järjestelmänvalvojan oikeudet vaaditaan." }); return; }
  next();
}

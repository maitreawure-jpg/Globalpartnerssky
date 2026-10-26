import type { Request, Response, NextFunction } from "express";
import { clerkClient, getAuth } from "@clerk/express";
import { db, profiles, type ProfileRecord } from "@workspace/db";
import { eq } from "drizzle-orm";

declare global {
  namespace Express {
    interface Request { profile?: ProfileRecord }
  }
}

export const isStaff = (req: Request) => req.profile?.role === "admin" || req.profile?.role === "staff";

export async function authenticated(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = getAuth(req).userId;
    if (!userId) { res.status(401).json({ error: "Connectez-vous pour continuer." }); return; }
    let [profile] = await db.select().from(profiles).where(eq(profiles.id, userId));
    const allowed = (process.env.GLOBALPARTNERSKY_ADMIN_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!profile || (allowed.includes(profile.email.toLowerCase()) && !profile.adminBootstrapApplied)) {
      const user = await clerkClient.users.getUser(userId);
      const primary = user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId && e.verification?.status === "verified");
      if (!primary) { res.status(403).json({ error: "Une adresse e-mail vérifiée est nécessaire." }); return; }
      const email = primary.emailAddress.toLowerCase();
      const role = allowed.includes(email) ? "admin" : profile?.role ?? "client";
      const adminBootstrapApplied = allowed.includes(email) || profile?.adminBootstrapApplied || false;
      [profile] = await db.insert(profiles).values({
        id: userId, email, name: [user.firstName, user.lastName].filter(Boolean).join(" ") || "Client Globalpartnersky", role, adminBootstrapApplied,
      }).onConflictDoUpdate({ target: profiles.id, set: { email, role, adminBootstrapApplied } }).returning();
    }
    req.profile = profile;
    next();
  } catch (error) { next(error); }
}

export function staffOnly(req: Request, res: Response, next: NextFunction) {
  if (!isStaff(req)) { res.status(403).json({ error: "Cet espace est réservé à l’équipe autorisée." }); return; }
  next();
}

export function adminOnly(req: Request, res: Response, next: NextFunction) {
  if (req.profile?.role !== "admin") { res.status(403).json({ error: "Accès administrateur requis." }); return; }
  next();
}

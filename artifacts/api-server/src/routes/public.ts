import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db, inquiries } from "@workspace/db";
import { CreateInquiryBody, CreateInquiryResponse, ListContentResponse, GetContentPageResponse } from "@workspace/api-zod";
import catalog from "../content/catalog.json";

export const publicRouter = Router();
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const canonical = (s: string) => "/" + s.split("?")[0].split("/").filter(Boolean).join("/") + (s.split("/").filter(Boolean).length ? "/" : "");
function publicBrand(value: unknown): unknown {
  if (typeof value === "string") {
    return value.replaceAll("KL-FINANCE", "Globalpartnersky")
      .replaceAll("KL-Finance", "Globalpartnersky")
      .replaceAll("Franfinance", "Globalpartnersky");
  }
  if (Array.isArray(value)) return value.map(publicBrand);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, publicBrand(item)]));
  }
  return value;
}
const byPath = new Map(catalog.map((p) => [canonical(p.path), p]));

publicRouter.get("/content", (req, res) => {
  const q = normalize(String(req.query.q ?? "").slice(0, 200));
  const kind = String(req.query.kind ?? "");
  const prefix = String(req.query.prefix ?? "");
  const limit = Math.min(500, Math.max(1, Number.parseInt(String(req.query.limit), 10) || 18));
  const page = Math.min(100000, Math.max(1, Number.parseInt(String(req.query.page), 10) || 1));
  const filtered = catalog.filter((p) => (!kind || p.kind === kind) && (!prefix || p.path.startsWith(prefix)) &&
    (!q || normalize(`${p.title} ${p.summary}`).includes(q)));
  res.json(ListContentResponse.parse(publicBrand({
    items: filtered.slice((page - 1) * limit, page * limit),
    total: filtered.length, page, pages: Math.ceil(filtered.length / limit),
  })));
});

publicRouter.get("/content/page", (req, res) => {
  const page = byPath.get(canonical(String(req.query.path ?? "")));
  if (!page) { res.status(404).json({ error: "Sivua ei löytynyt." }); return; }
  res.json(GetContentPageResponse.parse(publicBrand(page)));
});

const submissions = new Map<string, { count: number; expires: number }>();
publicRouter.post("/inquiries", async (req, res) => {
  const normalized = req.body && typeof req.body === "object" ? Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])) : req.body;
  const parsed = CreateInquiryBody.safeParse(normalized);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista lomakkeen kentät." }); return; }
  const body = parsed.data;
  if (!body.consent) { res.status(400).json({ error: "Suostumuksesi vaaditaan hakemuksen käsittelyyn." }); return; }
  if (body.kind === "callback" && (!body.phone || !/^[+\d(). -]{8,25}$/.test(body.phone) || body.phone.replace(/\D/g, "").length < 8)) {
    res.status(400).json({ error: "Ilmoita kelvollinen puhelinnumero takaisinsoittoa varten." }); return;
  }
  const now = Date.now();
  for (const [key, entry] of submissions) if (entry.expires < now) submissions.delete(key);
  const key = req.ip ?? "unknown";
  const entry = submissions.get(key) ?? { count: 0, expires: now + 3600000 };
  if (entry.count >= 12) { res.status(429).json({ error: "Liikaa pyyntöjä. Yritä myöhemmin uudelleen." }); return; }
  entry.count++; submissions.set(key, entry);
  const reference = `GP-C-${randomUUID().slice(0, 8).toUpperCase()}`;
  await db.insert(inquiries).values({
    reference, kind: body.kind, name: body.name.trim(), email: body.email.trim().toLowerCase(),
    phone: body.phone?.trim() || null, message: body.message.trim(), consent: true,
  });
  res.status(201).json(CreateInquiryResponse.parse({
    reference, message: "Yhteydenottopyyntösi on kirjattu Globalpartnerskyn käsittelyjonoon. Rahoitusta tai tiettyä yhteydenottoaikaa ei taata.",
  }));
});

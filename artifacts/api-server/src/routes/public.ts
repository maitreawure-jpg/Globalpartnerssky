import { Router } from "express";
import { randomUUID } from "node:crypto";
import { db, inquiries } from "@workspace/db";
import {
  CreateInquiryBody, CreateInquiryResponse, GetContentPageResponse, ListContentResponse,
  SendLoanRequestBody, SendLoanRequestResponse,
} from "@workspace/api-zod";
import { MailDeliveryError, sendGlobalpartnerskyEmail } from "../lib/resend";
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
function withinSubmissionLimit(ip: string): boolean {
  const now = Date.now();
  for (const [key, entry] of submissions) if (entry.expires < now) submissions.delete(key);
  const entry = submissions.get(ip) ?? { count: 0, expires: now + 3600000 };
  if (entry.count >= 12) return false;
  entry.count++;
  submissions.set(ip, entry);
  return true;
}

publicRouter.post("/inquiries", async (req, res) => {
  const normalized = req.body && typeof req.body === "object" ? Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value])) : req.body;
  const parsed = CreateInquiryBody.safeParse(normalized);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista lomakkeen kentät." }); return; }
  const body = parsed.data;
  if (!body.consent) { res.status(400).json({ error: "Suostumuksesi vaaditaan hakemuksen käsittelyyn." }); return; }
  if (body.kind === "callback" && (!body.phone || !/^[+\d(). -]{8,25}$/.test(body.phone) || body.phone.replace(/\D/g, "").length < 8)) {
    res.status(400).json({ error: "Ilmoita kelvollinen puhelinnumero takaisinsoittoa varten." }); return;
  }
  if (!withinSubmissionLimit(req.ip ?? "unknown")) { res.status(429).json({ error: "Liikaa pyyntöjä. Yritä myöhemmin uudelleen." }); return; }

  if (body.kind === "contact") {
    try {
      await sendGlobalpartnerskyEmail({
        subject: "Uusi yhteydenotto — Globalpartnersky",
        replyTo: body.email,
        idempotencyKey: body.submissionKey ?? randomUUID(),
        text: [
          "Uusi yhteydenotto Globalpartnerskyn verkkosivulta",
          "",
          `Nimi: ${body.name}`,
          `Sähköposti: ${body.email}`,
          `Puhelin: ${body.phone || "Ei ilmoitettu"}`,
          "",
          "Viesti:",
          body.message,
        ].join("\n"),
      });
    } catch (error) {
      req.log.error({ providerStatus: error instanceof MailDeliveryError ? error.status : undefined }, "Contact email delivery failed");
      res.status(502).json({ error: "Viestin lähetys ei onnistunut. Yritä hetken kuluttua uudelleen." });
      return;
    }
    res.status(201).json(CreateInquiryResponse.parse({ message: "Kiitos, viestisi on lähetetty." }));
    return;
  }

  const reference = `GP-C-${randomUUID().slice(0, 8).toUpperCase()}`;
  await db.insert(inquiries).values({
    reference, kind: body.kind, name: body.name.trim(), email: body.email.trim().toLowerCase(),
    phone: body.phone?.trim() || null, message: body.message.trim(), consent: true,
  });
  res.status(201).json(CreateInquiryResponse.parse({
    reference, message: "Yhteydenottopyyntösi on kirjattu Globalpartnerskyn käsittelyjonoon. Rahoitusta tai tiettyä yhteydenottoaikaa ei taata.",
  }));
});

publicRouter.post("/loan-requests", async (req, res): Promise<void> => {
  const parsed = SendLoanRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Tarkista hakemuksen kentät." }); return; }
  const body = parsed.data;
  if (!body.consent) { res.status(400).json({ error: "Suostumus vaaditaan hakemuksen lähettämiseen." }); return; }
  if (!/^[+\d(). -]{8,25}$/.test(body.phone) || body.phone.replace(/\D/g, "").length < 8) {
    res.status(400).json({ error: "Tarkista puhelinnumerosi." }); return;
  }
  if (body.location === "Muu kunta" && (body.otherLocation?.trim().length ?? 0) < 2) {
    res.status(400).json({ error: "Ilmoita paikkakuntasi." }); return;
  }
  if (!withinSubmissionLimit(req.ip ?? "unknown")) { res.status(429).json({ error: "Liikaa pyyntöjä. Yritä myöhemmin uudelleen." }); return; }

  const loanType = body.loanType === "personal" ? "Henkilökohtainen laina" : "Yrityslaina";
  const employment = {
    private_sector: "Yksityinen sektori",
    public_sector: "Julkinen sektori",
    self_employed: "Yrittäjä / freelancer",
  }[body.employmentType];
  const location = body.location === "Muu kunta" ? `Muu kunta (${body.otherLocation?.trim()})` : body.location;

  try {
    await sendGlobalpartnerskyEmail({
      subject: "Uusi lainahakemus — Globalpartnersky",
      replyTo: body.email,
      idempotencyKey: body.submissionKey,
      text: [
        "Uusi lainahakemus Globalpartnerskyn verkkosivulta",
        "",
        `Lainatyyppi: ${loanType}`,
        `Työtilanne: ${employment}`,
        `Nimi: ${body.name.trim()}`,
        `Puhelin: ${body.phone.trim()}`,
        `Sähköposti: ${body.email?.trim() || "Ei ilmoitettu"}`,
        `Ammatti: ${body.jobTitle?.trim() || "Ei ilmoitettu"}`,
        `Haettava summa: ${body.loanAmount.toLocaleString("fi-FI")} €`,
        `Kuukausittainen nettopalkka: ${body.salaryAmount.toLocaleString("fi-FI")} €`,
        `Paikkakunta: ${location}`,
        `Palkanmaksutapa: ${body.salaryMethod === "bank_transfer" ? "Pankkisiirto" : "Muu maksutapa"}`,
        "",
        "Hakija on hyväksynyt tietojensa käsittelyn hakemuksen käsittelyä varten.",
      ].join("\n"),
    });
  } catch (error) {
    req.log.error({ providerStatus: error instanceof MailDeliveryError ? error.status : undefined }, "Loan request email delivery failed");
    res.status(502).json({ error: "Hakemuksen lähetys ei onnistunut. Yritä hetken kuluttua uudelleen." });
    return;
  }

  res.status(201).json(SendLoanRequestResponse.parse({ message: "Hakemuksesi on lähetetty." }));
});

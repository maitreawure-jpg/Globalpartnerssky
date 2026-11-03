import { Router } from "express";
import { GetContentPageResponse, ListContentResponse } from "@workspace/api-zod";
import catalog from "../content/catalog.json";

export const publicRouter = Router();
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const canonical = (s: string) => "/" + s.split("?")[0].split("/").filter(Boolean).join("/") + (s.split("/").filter(Boolean).length ? "/" : "");
const hiddenPagePaths = new Set([
  "/mentions-legales/",
  "/accessibilite-numerique/",
  "/charte-protection-donnees-personnelles/",
  "/plan-du-site/",
]);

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

const visibleCatalog = catalog.filter((item) => !hiddenPagePaths.has(canonical(item.path)));
const byPath = new Map(visibleCatalog.map((page) => [canonical(page.path), page]));

publicRouter.get("/content", (req, res) => {
  const q = normalize(String(req.query.q ?? "").slice(0, 200));
  const kind = String(req.query.kind ?? "");
  const prefix = String(req.query.prefix ?? "");
  const limit = Math.min(500, Math.max(1, Number.parseInt(String(req.query.limit), 10) || 18));
  const page = Math.min(100000, Math.max(1, Number.parseInt(String(req.query.page), 10) || 1));
  const filtered = visibleCatalog.filter((item) => (!kind || item.kind === kind) && (!prefix || item.path.startsWith(prefix)) &&
    (!q || normalize(`${item.title} ${item.summary}`).includes(q)));
  res.json(ListContentResponse.parse(publicBrand({
    items: filtered.slice((page - 1) * limit, page * limit),
    total: filtered.length,
    page,
    pages: Math.ceil(filtered.length / limit),
  })));
});

publicRouter.get("/content/page", (req, res) => {
  const page = byPath.get(canonical(String(req.query.path ?? "")));
  if (!page) { res.status(404).json({ error: "Sivua ei löytynyt." }); return; }
  res.json(GetContentPageResponse.parse(publicBrand(page)));
});

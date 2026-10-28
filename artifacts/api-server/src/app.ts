import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import cookieParser from "cookie-parser";
import router from "./routes";
import { logger } from "./lib/logger";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import { CLERK_PROXY_PATH, clerkProxyMiddleware, getClerkProxyHost } from "./middlewares/clerkProxyMiddleware";

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);
app.set("trust proxy", 1);
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());
app.use(cors({ origin: false }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(clerkMiddleware((req) => ({
  publishableKey: publishableKeyFromHost(getClerkProxyHost(req) ?? "", process.env.CLERK_PUBLISHABLE_KEY),
})));
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && req.headers.origin) {
    const host = getClerkProxyHost(req) ?? req.get("host") ?? "";
    try {
      if (new URL(req.headers.origin).host !== host) {
        res.status(403).json({ error: "Pyyntö on lähetetty kielletyltä alkuperältä." }); return;
      }
    } catch { res.status(403).json({ error: "Virheellinen alkuperä." }); return; }
  }
  next();
});

app.use("/api", router);
app.use(((error, req, res, _next) => {
  req.log.error({ errorType: error instanceof Error ? error.name : "UnknownError" }, "API request failed");
  if (!res.headersSent) res.status(500).json({ error: "Tapahtui virhe. Yritä uudelleen." });
}) as express.ErrorRequestHandler);

export default app;

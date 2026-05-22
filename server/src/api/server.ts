import express from "express";
import cors from "cors";
import helmet from "helmet";
import fileRoutes from "./routes/files.js";
import repoRoutes from "./routes/repos.js";
import type { ServerConfig } from "../types.js";

export function createApiServer(config: ServerConfig): express.Application {
  const app = express();

  // ── Security middleware ────────────────────────────────────────────────────
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: config.corsOrigin,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization", "X-API-Key"],
    })
  );

  // ── Body parsing ───────────────────────────────────────────────────────────
  app.use(express.json({ limit: "50mb" }));

  // ── API key authentication ─────────────────────────────────────────────────
  app.use("/api", (req, res, next) => {
    const key = req.headers["x-api-key"] ?? req.headers.authorization?.replace("Bearer ", "");
    if (key !== config.apiSecret) {
      res.status(401).json({ success: false, error: "Unauthorized: invalid or missing API key" });
      return;
    }
    next();
  });

  // ── Routes ────────────────────────────────────────────────────────────────
  app.use("/api/files", fileRoutes);
  app.use("/api/repos", repoRoutes);

  // ── Health check (unauthenticated) ────────────────────────────────────────
  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "plutogit", version: "1.0.0" });
  });

  // ── Global error handler ──────────────────────────────────────────────────
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error("[PlutoGIT API Error]", err.message);
    const status = (err as { status?: number }).status ?? 500;
    res.status(status).json({
      success: false,
      error: process.env.NODE_ENV === "production" ? "Internal server error" : err.message,
    });
  });

  return app;
}

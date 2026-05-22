import { Router, Request, Response } from "express";
import { z } from "zod";
import { pushFile, pushFiles, getFile, deleteFile, listFiles } from "../../github/files.js";

const router = Router();

// ── Validation schemas ────────────────────────────────────────────────────────

const fileEntrySchema = z.object({
  path: z.string().min(1),
  content: z.string(),
  encoding: z.enum(["utf-8", "base64"]).optional().default("utf-8"),
});

const pushFileSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  path: z.string().min(1),
  content: z.string(),
  encoding: z.enum(["utf-8", "base64"]).optional().default("utf-8"),
  message: z.string().min(1),
  branch: z.string().optional(),
});

const pushFilesSchema = z.object({
  owner: z.string().min(1),
  repo: z.string().min(1),
  files: z.array(fileEntrySchema).min(1),
  message: z.string().min(1),
  branch: z.string().optional(),
});

// ── Routes ────────────────────────────────────────────────────────────────────

/**
 * POST /api/files/push
 * Push a single file to GitHub.
 */
router.post("/push", async (req: Request, res: Response) => {
  const parsed = pushFileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: parsed.error.flatten() });
    return;
  }

  const { owner, repo, path, content, encoding, message, branch } = parsed.data;
  const result = await pushFile(owner, repo, { path, content, encoding }, { message, branch });

  res.json({ success: true, data: result });
});

/**
 * POST /api/files/push-bulk
 * Push multiple files in a single commit.
 */
router.post("/push-bulk", async (req: Request, res: Response) => {
  const parsed = pushFilesSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: parsed.error.flatten() });
    return;
  }

  const { owner, repo, files, message, branch } = parsed.data;
  const result = await pushFiles(owner, repo, files, { message, branch });

  res.json({ success: true, data: result });
});

/**
 * GET /api/files/:owner/:repo/*
 * Get file contents from GitHub.
 */
router.get("/:owner/:repo/*", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const filePath = (req.params as Record<string, string>)[0] ?? "";
  const branch = req.query.branch as string | undefined;

  const result = await getFile(owner, repo, filePath, branch);
  res.json({ success: true, data: result });
});

/**
 * DELETE /api/files/:owner/:repo/*
 * Delete a file from GitHub.
 */
router.delete("/:owner/:repo/*", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const filePath = (req.params as Record<string, string>)[0] ?? "";
  const { message, branch } = req.body as { message?: string; branch?: string };

  if (!message) {
    res.status(400).json({ success: false, error: "message is required" });
    return;
  }

  const result = await deleteFile(owner, repo, filePath, message, branch);
  res.json({ success: true, data: result });
});

/**
 * GET /api/files/:owner/:repo (no trailing path) — list root
 * GET /api/files/list/:owner/:repo/*  — list directory
 */
router.get("/list/:owner/:repo/*?", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const dirPath = (req.params as Record<string, string>)[0] ?? "";
  const branch = req.query.branch as string | undefined;

  const entries = await listFiles(owner, repo, dirPath, branch);
  res.json({ success: true, data: entries });
});

export default router;

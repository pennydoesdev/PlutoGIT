import { Router, Request, Response } from "express";
import { z } from "zod";
import {
  listRepos,
  listOrgRepos,
  getRepo,
  createRepo,
  forkRepo,
  listBranches,
  createBranch,
  deleteBranch,
  listCommits,
  getCommit,
  listOrgs,
} from "../../github/repos.js";
import { verifyToken } from "../../github/client.js";

const router = Router();

// ── Repositories ──────────────────────────────────────────────────────────────

/** GET /api/repos — list all accessible repos */
router.get("/", async (req: Request, res: Response) => {
  const type = (req.query.type as string) ?? "all";
  const sort = (req.query.sort as string) ?? "updated";
  const per_page = parseInt((req.query.per_page as string) ?? "30", 10);
  const page = parseInt((req.query.page as string) ?? "1", 10);

  const repos = await listRepos({ type: type as Parameters<typeof listRepos>[0]["type"], sort: sort as Parameters<typeof listRepos>[0]["sort"], perPage: per_page, page });
  res.json({ success: true, data: repos });
});

/** GET /api/repos/orgs — list user's orgs */
router.get("/orgs", async (_req: Request, res: Response) => {
  const orgs = await listOrgs();
  res.json({ success: true, data: orgs });
});

/** GET /api/repos/verify — verify token */
router.get("/verify", async (_req: Request, res: Response) => {
  const token = process.env.GITHUB_TOKEN ?? "";
  const info = await verifyToken(token);
  res.json({ success: true, data: info });
});

/** GET /api/repos/org/:org — list repos for an org */
router.get("/org/:org", async (req: Request, res: Response) => {
  const { org } = req.params;
  const repos = await listOrgRepos(org);
  res.json({ success: true, data: repos });
});

/** GET /api/repos/:owner/:repo — get single repo */
router.get("/:owner/:repo", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const repoInfo = await getRepo(owner, repo);
  res.json({ success: true, data: repoInfo });
});

/** POST /api/repos — create a new repo */
router.post("/", async (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(1),
    description: z.string().optional(),
    private: z.boolean().optional().default(false),
    org: z.string().optional(),
    auto_init: z.boolean().optional().default(true),
    gitignore_template: z.string().optional(),
    license_template: z.string().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: parsed.error.flatten() });
    return;
  }

  const repoInfo = await createRepo({
    name: parsed.data.name,
    description: parsed.data.description,
    isPrivate: parsed.data.private,
    org: parsed.data.org,
    autoInit: parsed.data.auto_init,
    gitignoreTemplate: parsed.data.gitignore_template,
    licenseTemplate: parsed.data.license_template,
  });

  res.status(201).json({ success: true, data: repoInfo });
});

/** POST /api/repos/:owner/:repo/fork */
router.post("/:owner/:repo/fork", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const { org } = req.body as { org?: string };

  const repoInfo = await forkRepo(owner, repo, org);
  res.json({ success: true, data: repoInfo });
});

// ── Branches ──────────────────────────────────────────────────────────────────

/** GET /api/repos/:owner/:repo/branches */
router.get("/:owner/:repo/branches", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const branches = await listBranches(owner, repo);
  res.json({ success: true, data: branches });
});

/** POST /api/repos/:owner/:repo/branches */
router.post("/:owner/:repo/branches", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const { name, from_branch } = req.body as { name?: string; from_branch?: string };

  if (!name) {
    res.status(400).json({ success: false, error: "name is required" });
    return;
  }

  const branch = await createBranch(owner, repo, name, from_branch);
  res.status(201).json({ success: true, data: branch });
});

/** DELETE /api/repos/:owner/:repo/branches/:branch */
router.delete("/:owner/:repo/branches/:branch", async (req: Request, res: Response) => {
  const { owner, repo, branch } = req.params;
  await deleteBranch(owner, repo, branch);
  res.json({ success: true, message: `Branch '${branch}' deleted` });
});

// ── Commits ───────────────────────────────────────────────────────────────────

/** GET /api/repos/:owner/:repo/commits */
router.get("/:owner/:repo/commits", async (req: Request, res: Response) => {
  const { owner, repo } = req.params;
  const branch = req.query.branch as string | undefined;
  const path = req.query.path as string | undefined;
  const limit = parseInt((req.query.limit as string) ?? "20", 10);

  const commits = await listCommits(owner, repo, { branch, path, limit });
  res.json({ success: true, data: commits });
});

/** GET /api/repos/:owner/:repo/commits/:sha */
router.get("/:owner/:repo/commits/:sha", async (req: Request, res: Response) => {
  const { owner, repo, sha } = req.params;
  const commit = await getCommit(owner, repo, sha);
  res.json({ success: true, data: commit });
});

export default router;

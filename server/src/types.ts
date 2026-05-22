/**
 * Shared TypeScript types for PlutoGIT server.
 * These interfaces are used by both the MCP tools and the REST API.
 */

// ── GitHub file operations ────────────────────────────────────────────────────

/** A single file to be pushed to GitHub. */
export interface FileEntry {
  /** Repository-relative path, e.g. "src/index.ts" */
  path: string;
  /** UTF-8 text content or base64-encoded binary content */
  content: string;
  /** Encoding of `content`. Default: "utf-8" */
  encoding?: "utf-8" | "base64";
}

/** Options common to all write operations. */
export interface PushOptions {
  /** Target branch. Defaults to the repository's default branch. */
  branch?: string;
  /** Commit message. Required for all writes. */
  message: string;
  /** Override committer name (falls back to env/token owner). */
  committerName?: string;
  /** Override committer email. */
  committerEmail?: string;
}

/** Result returned after a successful push. */
export interface PushResult {
  sha: string;
  url: string;
  branch: string;
  filesChanged: number;
}

// ── Repository ────────────────────────────────────────────────────────────────

export interface RepoInfo {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  description: string | null;
  isPrivate: boolean;
  isOrg: boolean;
  defaultBranch: string;
  url: string;
  cloneUrl: string;
  topics: string[];
  language: string | null;
  stars: number;
  forks: number;
  openIssues: number;
  updatedAt: string;
}

export interface CreateRepoOptions {
  name: string;
  description?: string;
  isPrivate?: boolean;
  /** Create under an org instead of the authenticated user. */
  org?: string;
  autoInit?: boolean;
  gitignoreTemplate?: string;
  licenseTemplate?: string;
}

// ── Branch ────────────────────────────────────────────────────────────────────

export interface BranchInfo {
  name: string;
  sha: string;
  isProtected: boolean;
  url: string;
}

// ── Commit ────────────────────────────────────────────────────────────────────

export interface CommitInfo {
  sha: string;
  message: string;
  author: {
    name: string;
    email: string;
    date: string;
  };
  url: string;
  filesChanged?: number;
}

// ── API request / response shapes ────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// ── Config ────────────────────────────────────────────────────────────────────

export interface ServerConfig {
  githubToken: string;
  committerName: string;
  committerEmail: string;
  port: number;
  host: string;
  apiSecret: string;
  corsOrigin: string;
  logLevel: string;
  rateLimitMax: number;
  rateLimitWindowMs: number;
}

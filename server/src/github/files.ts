import { getOctokit } from "./client.js";
import { getConfig } from "../config.js";
import type { FileEntry, PushOptions, PushResult } from "../types.js";

// ── Helpers ───────────────────────────────────────────────────────────────────

async function getDefaultBranch(
  octokit: ReturnType<typeof getOctokit>,
  owner: string,
  repo: string
): Promise<string> {
  const { data } = await octokit.repos.get({ owner, repo });
  return data.default_branch;
}

async function getFileSha(
  octokit: ReturnType<typeof getOctokit>,
  owner: string,
  repo: string,
  path: string,
  branch: string
): Promise<string | undefined> {
  try {
    const { data } = await octokit.repos.getContent({ owner, repo, path, ref: branch });
    if ("sha" in data) return data.sha;
  } catch (err: unknown) {
    if ((err as { status?: number }).status === 404) return undefined;
    throw err;
  }
}

function encodeContent(content: string, encoding: FileEntry["encoding"] = "utf-8"): string {
  if (encoding === "base64") return content;
  return Buffer.from(content, "utf-8").toString("base64");
}

// ── Single file push ──────────────────────────────────────────────────────────

/**
 * Push a single file to a GitHub repository.
 * Creates the file if it doesn't exist; updates it otherwise.
 */
export async function pushFile(
  owner: string,
  repo: string,
  file: FileEntry,
  options: PushOptions,
  token?: string
): Promise<PushResult> {
  const octokit = getOctokit(token);
  const config = getConfig();
  const branch = options.branch ?? (await getDefaultBranch(octokit, owner, repo));

  const sha = await getFileSha(octokit, owner, repo, file.path, branch);
  const contentBase64 = encodeContent(file.content, file.encoding);

  const { data } = await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: file.path,
    message: options.message,
    content: contentBase64,
    branch,
    sha,
    committer: {
      name: options.committerName ?? config.committerName,
      email: options.committerEmail ?? config.committerEmail,
    },
  });

  return {
    sha: data.commit.sha ?? "",
    url: data.commit.html_url ?? "",
    branch,
    filesChanged: 1,
  };
}

// ── Bulk file push ────────────────────────────────────────────────────────────

/**
 * Push multiple files to a GitHub repository in a single commit using the
 * Git Data API (tree + commit). This is more efficient than individual file
 * pushes and creates exactly one commit for the entire batch.
 *
 * Supports text and binary (base64) files.
 */
export async function pushFiles(
  owner: string,
  repo: string,
  files: FileEntry[],
  options: PushOptions,
  token?: string
): Promise<PushResult> {
  if (files.length === 0) throw new Error("No files provided to push.");

  const octokit = getOctokit(token);
  const config = getConfig();
  const branch = options.branch ?? (await getDefaultBranch(octokit, owner, repo));

  // Get the latest commit SHA on the branch
  const { data: refData } = await octokit.git.getRef({
    owner,
    repo,
    ref: `heads/${branch}`,
  });
  const latestCommitSha = refData.object.sha;

  // Get the tree SHA from the latest commit
  const { data: commitData } = await octokit.git.getCommit({
    owner,
    repo,
    commit_sha: latestCommitSha,
  });
  const baseTreeSha = commitData.tree.sha;

  // Build tree entries — use "blob" mode for all files
  const treeEntries = await Promise.all(
    files.map(async (file) => {
      if (file.encoding === "base64") {
        // Binary blob: create a blob directly
        const { data: blob } = await octokit.git.createBlob({
          owner,
          repo,
          content: file.content,
          encoding: "base64",
        });
        return {
          path: file.path,
          mode: "100644" as const,
          type: "blob" as const,
          sha: blob.sha,
        };
      }
      // Text content: pass inline via content field
      return {
        path: file.path,
        mode: "100644" as const,
        type: "blob" as const,
        content: file.content,
      };
    })
  );

  // Create new tree
  const { data: newTree } = await octokit.git.createTree({
    owner,
    repo,
    base_tree: baseTreeSha,
    tree: treeEntries,
  });

  // Create commit
  const committerName = options.committerName ?? config.committerName;
  const committerEmail = options.committerEmail ?? config.committerEmail;
  const isoDate = new Date().toISOString();

  const { data: newCommit } = await octokit.git.createCommit({
    owner,
    repo,
    message: options.message,
    tree: newTree.sha,
    parents: [latestCommitSha],
    committer: { name: committerName, email: committerEmail, date: isoDate },
    author: { name: committerName, email: committerEmail, date: isoDate },
  });

  // Update branch ref
  await octokit.git.updateRef({
    owner,
    repo,
    ref: `heads/${branch}`,
    sha: newCommit.sha,
    force: false,
  });

  return {
    sha: newCommit.sha,
    url: newCommit.html_url,
    branch,
    filesChanged: files.length,
  };
}

// ── Get file ──────────────────────────────────────────────────────────────────

/** Retrieve file content from a GitHub repository. */
export async function getFile(
  owner: string,
  repo: string,
  path: string,
  branch?: string,
  token?: string
): Promise<{ content: string; sha: string; encoding: string; size: number }> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.getContent({
    owner,
    repo,
    path,
    ref: branch,
  });

  if (Array.isArray(data)) throw new Error(`Path "${path}" is a directory, not a file.`);
  if (data.type !== "file") throw new Error(`Path "${path}" is not a regular file.`);

  const decodedContent = Buffer.from(data.content, "base64").toString("utf-8");
  return {
    content: decodedContent,
    sha: data.sha,
    encoding: data.encoding,
    size: data.size,
  };
}

// ── Delete file ───────────────────────────────────────────────────────────────

/** Delete a file from a GitHub repository. */
export async function deleteFile(
  owner: string,
  repo: string,
  path: string,
  message: string,
  branch?: string,
  token?: string
): Promise<{ sha: string }> {
  const octokit = getOctokit(token);
  const config = getConfig();
  const targetBranch = branch ?? (await getDefaultBranch(octokit, owner, repo));

  const sha = await getFileSha(octokit, owner, repo, path, targetBranch);
  if (!sha) throw new Error(`File not found: ${path} on branch ${targetBranch}`);

  const { data } = await octokit.repos.deleteFile({
    owner,
    repo,
    path,
    message,
    sha,
    branch: targetBranch,
    committer: {
      name: config.committerName,
      email: config.committerEmail,
    },
  });

  return { sha: data.commit.sha ?? "" };
}

// ── List files ────────────────────────────────────────────────────────────────

export interface FileListEntry {
  name: string;
  path: string;
  type: "file" | "dir" | "symlink" | "submodule";
  size: number;
  sha: string;
  url: string;
}

/** List files and directories at a given path in a repository. */
export async function listFiles(
  owner: string,
  repo: string,
  path = "",
  branch?: string,
  token?: string
): Promise<FileListEntry[]> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.getContent({
    owner,
    repo,
    path,
    ref: branch,
  });

  if (!Array.isArray(data)) throw new Error(`Path "${path}" is a file, not a directory.`);

  return data.map((item) => ({
    name: item.name,
    path: item.path,
    type: item.type as FileListEntry["type"],
    size: item.size,
    sha: item.sha,
    url: item.html_url ?? "",
  }));
}

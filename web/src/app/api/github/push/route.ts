import { NextRequest, NextResponse } from "next/server";
import { Octokit } from "@octokit/rest";
import { resolveGitHubToken, resolveCommitter } from "@/lib/config";

interface FileEntry {
  path: string;
  content: string;
  encoding?: "utf-8" | "base64";
}

interface PushRequest {
  owner: string;
  repo: string;
  files: FileEntry[];
  message: string;
  branch?: string;
}

async function getDefaultBranch(octokit: Octokit, owner: string, repo: string): Promise<string> {
  const { data } = await octokit.repos.get({ owner, repo });
  return data.default_branch;
}

export async function POST(request: NextRequest) {
  try {
    const token = await resolveGitHubToken();
    const { name: committerName, email: committerEmail } = await resolveCommitter();

    const body = (await request.json()) as PushRequest;
    const { owner, repo, files, message, branch: requestedBranch } = body;

    if (!owner || !repo || !files?.length || !message) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: owner, repo, files, message" },
        { status: 400 }
      );
    }

    const octokit = new Octokit({ auth: token });
    const branch = requestedBranch ?? (await getDefaultBranch(octokit, owner, repo));

    // Get latest commit SHA on branch
    const { data: refData } = await octokit.git.getRef({ owner, repo, ref: `heads/${branch}` });
    const latestSha = refData.object.sha;

    // Get base tree SHA
    const { data: commitData } = await octokit.git.getCommit({
      owner,
      repo,
      commit_sha: latestSha,
    });
    const baseTreeSha = commitData.tree.sha;

    // Build tree entries
    const treeEntries = await Promise.all(
      files.map(async (file) => {
        if (file.encoding === "base64") {
          const { data: blob } = await octokit.git.createBlob({
            owner,
            repo,
            content: file.content,
            encoding: "base64",
          });
          return { path: file.path, mode: "100644" as const, type: "blob" as const, sha: blob.sha };
        }
        return {
          path: file.path,
          mode: "100644" as const,
          type: "blob" as const,
          content: file.content,
        };
      })
    );

    // Create tree, commit, update ref
    const { data: newTree } = await octokit.git.createTree({
      owner,
      repo,
      base_tree: baseTreeSha,
      tree: treeEntries,
    });

    const isoDate = new Date().toISOString();
    const { data: newCommit } = await octokit.git.createCommit({
      owner,
      repo,
      message,
      tree: newTree.sha,
      parents: [latestSha],
      committer: { name: committerName, email: committerEmail, date: isoDate },
      author: { name: committerName, email: committerEmail, date: isoDate },
    });

    await octokit.git.updateRef({ owner, repo, ref: `heads/${branch}`, sha: newCommit.sha });

    return NextResponse.json({
      success: true,
      data: {
        sha: newCommit.sha,
        url: newCommit.html_url,
        branch,
        filesChanged: files.length,
      },
    });
  } catch (err: unknown) {
    const message = (err as Error).message;
    const status = message.includes("Not authenticated") ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

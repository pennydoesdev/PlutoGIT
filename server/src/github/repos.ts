import { getOctokit } from "./client.js";
import type { BranchInfo, CommitInfo, CreateRepoOptions, RepoInfo } from "../types.js";

// ── Repositories ──────────────────────────────────────────────────────────────

/** List repositories accessible to the authenticated user. */
export async function listRepos(
  options: {
    type?: "all" | "owner" | "member" | "public" | "private";
    sort?: "created" | "updated" | "pushed" | "full_name";
    perPage?: number;
    page?: number;
  } = {},
  token?: string
): Promise<RepoInfo[]> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.listForAuthenticatedUser({
    type: options.type ?? "all",
    sort: options.sort ?? "updated",
    per_page: options.perPage ?? 50,
    page: options.page ?? 1,
  });

  return data.map(mapRepo);
}

/** List repositories for an organization. */
export async function listOrgRepos(
  org: string,
  options: { type?: "all" | "public" | "private" | "forks" | "sources" | "member"; perPage?: number; page?: number } = {},
  token?: string
): Promise<RepoInfo[]> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.listForOrg({
    org,
    type: options.type ?? "all",
    per_page: options.perPage ?? 50,
    page: options.page ?? 1,
  });

  return data.map(mapRepo);
}

/** Get information about a single repository. */
export async function getRepo(owner: string, repo: string, token?: string): Promise<RepoInfo> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.get({ owner, repo });
  return mapRepo(data);
}

/** Create a new repository. */
export async function createRepo(
  options: CreateRepoOptions,
  token?: string
): Promise<RepoInfo> {
  const octokit = getOctokit(token);

  if (options.org) {
    const { data } = await octokit.repos.createInOrg({
      org: options.org,
      name: options.name,
      description: options.description,
      private: options.isPrivate ?? false,
      auto_init: options.autoInit ?? true,
      gitignore_template: options.gitignoreTemplate,
      license_template: options.licenseTemplate,
    });
    return mapRepo(data);
  }

  const { data } = await octokit.repos.createForAuthenticatedUser({
    name: options.name,
    description: options.description,
    private: options.isPrivate ?? false,
    auto_init: options.autoInit ?? true,
    gitignore_template: options.gitignoreTemplate,
    license_template: options.licenseTemplate,
  });
  return mapRepo(data);
}

/** Fork a repository. */
export async function forkRepo(
  owner: string,
  repo: string,
  targetOrg?: string,
  token?: string
): Promise<RepoInfo> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.createFork({
    owner,
    repo,
    organization: targetOrg,
  });
  return mapRepo(data);
}

// ── Branches ──────────────────────────────────────────────────────────────────

/** List branches in a repository. */
export async function listBranches(
  owner: string,
  repo: string,
  token?: string
): Promise<BranchInfo[]> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.listBranches({ owner, repo, per_page: 100 });

  return data.map((b) => ({
    name: b.name,
    sha: b.commit.sha,
    isProtected: b.protected,
    url: `https://github.com/${owner}/${repo}/tree/${b.name}`,
  }));
}

/** Create a new branch from an existing one. */
export async function createBranch(
  owner: string,
  repo: string,
  name: string,
  fromBranch?: string,
  token?: string
): Promise<BranchInfo> {
  const octokit = getOctokit(token);

  // Determine source branch SHA
  let sourceSha: string;
  if (fromBranch) {
    const { data: ref } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${fromBranch}`,
    });
    sourceSha = ref.object.sha;
  } else {
    const { data: repoData } = await octokit.repos.get({ owner, repo });
    const { data: ref } = await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${repoData.default_branch}`,
    });
    sourceSha = ref.object.sha;
  }

  const { data } = await octokit.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${name}`,
    sha: sourceSha,
  });

  return {
    name,
    sha: data.object.sha,
    isProtected: false,
    url: `https://github.com/${owner}/${repo}/tree/${name}`,
  };
}

/** Delete a branch. */
export async function deleteBranch(
  owner: string,
  repo: string,
  name: string,
  token?: string
): Promise<void> {
  const octokit = getOctokit(token);
  await octokit.git.deleteRef({ owner, repo, ref: `heads/${name}` });
}

// ── Commits ───────────────────────────────────────────────────────────────────

/** List commits on a branch, optionally filtered by path. */
export async function listCommits(
  owner: string,
  repo: string,
  options: { branch?: string; path?: string; limit?: number } = {},
  token?: string
): Promise<CommitInfo[]> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.listCommits({
    owner,
    repo,
    sha: options.branch,
    path: options.path,
    per_page: Math.min(options.limit ?? 20, 100),
  });

  return data.map((c) => ({
    sha: c.sha,
    message: c.commit.message,
    author: {
      name: c.commit.author?.name ?? "Unknown",
      email: c.commit.author?.email ?? "",
      date: c.commit.author?.date ?? "",
    },
    url: c.html_url,
  }));
}

/** Get details of a single commit. */
export async function getCommit(
  owner: string,
  repo: string,
  sha: string,
  token?: string
): Promise<CommitInfo> {
  const octokit = getOctokit(token);
  const { data } = await octokit.repos.getCommit({ owner, repo, ref: sha });

  return {
    sha: data.sha,
    message: data.commit.message,
    author: {
      name: data.commit.author?.name ?? "Unknown",
      email: data.commit.author?.email ?? "",
      date: data.commit.author?.date ?? "",
    },
    url: data.html_url,
    filesChanged: data.files?.length ?? 0,
  };
}

// ── Orgs ──────────────────────────────────────────────────────────────────────

/** List organizations the authenticated user belongs to. */
export async function listOrgs(token?: string): Promise<Array<{ login: string; url: string }>> {
  const octokit = getOctokit(token);
  const { data } = await octokit.orgs.listForAuthenticatedUser({ per_page: 100 });
  return data.map((o) => ({ login: o.login, url: o.url }));
}

// ── Internal mapper ───────────────────────────────────────────────────────────

function mapRepo(data: {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  description: string | null;
  private: boolean;
  default_branch: string;
  html_url: string;
  clone_url: string;
  topics?: string[];
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  updated_at: string | null;
}): RepoInfo {
  const ownerLogin = data.owner.login;
  const orgPart = data.full_name.split("/")[0];
  return {
    id: data.id,
    name: data.name,
    fullName: data.full_name,
    owner: ownerLogin,
    description: data.description,
    isPrivate: data.private,
    isOrg: orgPart !== ownerLogin,
    defaultBranch: data.default_branch,
    url: data.html_url,
    cloneUrl: data.clone_url,
    topics: data.topics ?? [],
    language: data.language,
    stars: data.stargazers_count,
    forks: data.forks_count,
    openIssues: data.open_issues_count,
    updatedAt: data.updated_at ?? "",
  };
}

/**
 * Server-side GitHub utility functions.
 * All functions accept a token explicitly — never read from env here.
 * Called only from Next.js API routes (server-side), never from client code.
 */
import { Octokit } from "@octokit/rest";

export function createOctokit(token: string) {
  return new Octokit({ auth: token });
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface RepoSummary {
  id: number;
  name: string;
  fullName: string;
  owner: string;
  description: string | null;
  isPrivate: boolean;
  defaultBranch: string;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  isOrg: boolean;
}

export interface OrgSummary {
  login: string;
  name: string | null;
  avatarUrl: string;
  description: string | null;
  reposUrl: string;
}

export interface CreateRepoInput {
  name: string;
  description?: string;
  isPrivate: boolean;
  /** When set, creates the repo under this org instead of the user. */
  org?: string;
  autoInit: boolean;
  gitignoreTemplate?: string;
  licenseTemplate?: string;
}

// ── Repos ─────────────────────────────────────────────────────────────────────

/** List all repos accessible to the token (personal + orgs the user is a member of). */
export async function fetchRepos(token: string): Promise<RepoSummary[]> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.listForAuthenticatedUser({
    type: "all",
    sort: "updated",
    per_page: 100,
    affiliation: "owner,collaborator,organization_member",
  });
  return data.map(mapRepo);
}

/** List repos belonging to a specific org. */
export async function fetchOrgRepos(token: string, org: string): Promise<RepoSummary[]> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.listForOrg({
    org,
    type: "all",
    sort: "updated",
    per_page: 100,
  });
  return data.map(mapRepo);
}

/** Create a repository under the authenticated user or an org. */
export async function createRepo(
  token: string,
  input: CreateRepoInput
): Promise<RepoSummary> {
  const octokit = createOctokit(token);

  const shared = {
    name: input.name,
    description: input.description || undefined,
    private: input.isPrivate,
    auto_init: input.autoInit,
    gitignore_template: input.gitignoreTemplate || undefined,
    license_template: input.licenseTemplate || undefined,
  };

  if (input.org) {
    const { data } = await octokit.repos.createInOrg({ org: input.org, ...shared });
    return mapRepo(data);
  }

  const { data } = await octokit.repos.createForAuthenticatedUser(shared);
  return mapRepo(data);
}

// ── Orgs ──────────────────────────────────────────────────────────────────────

/** List all orgs the authenticated user belongs to, with full details. */
export async function fetchOrgs(token: string): Promise<OrgSummary[]> {
  const octokit = createOctokit(token);

  // listForAuthenticatedUser gives us all orgs the user is a member of
  const { data: memberOrgs } = await octokit.orgs.listForAuthenticatedUser({ per_page: 100 });

  // Enrich each org with its full profile (name, description)
  const enriched = await Promise.allSettled(
    memberOrgs.map((o) => octokit.orgs.get({ org: o.login }))
  );

  return enriched.map((result, i) => {
    if (result.status === "fulfilled") {
      const d = result.value.data;
      return {
        login: d.login,
        name: d.name ?? null,
        avatarUrl: d.avatar_url,
        description: d.description ?? null,
        reposUrl: d.repos_url,
      };
    }
    // Fallback if the enrichment call fails (e.g. private org settings)
    return {
      login: memberOrgs[i].login,
      name: null,
      avatarUrl: memberOrgs[i].avatar_url,
      description: null,
      reposUrl: "",
    };
  });
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export async function verifyGitHubToken(token: string): Promise<{
  valid: boolean;
  login?: string;
  scopes?: string[];
  error?: string;
}> {
  try {
    const octokit = createOctokit(token);
    const response = await octokit.request("GET /user");
    const scopeHeader =
      (response.headers as Record<string, string | undefined>)["x-oauth-scopes"] ?? "";
    const scopes = scopeHeader
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    return { valid: true, login: response.data.login, scopes };
  } catch (err: unknown) {
    return { valid: false, error: (err as Error).message };
  }
}

// ── Internal mapper ───────────────────────────────────────────────────────────

function mapRepo(data: {
  id: number;
  name: string;
  full_name: string;
  owner: { login: string };
  description?: string | null;
  private: boolean;
  default_branch: string;
  html_url: string;
  language?: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at?: string | null;
}): RepoSummary {
  const ownerLogin = data.owner.login;
  const orgPart = data.full_name.split("/")[0];
  return {
    id: data.id,
    name: data.name,
    fullName: data.full_name,
    owner: ownerLogin,
    description: data.description ?? null,
    isPrivate: data.private,
    defaultBranch: data.default_branch,
    url: data.html_url,
    language: data.language ?? null,
    stars: data.stargazers_count,
    forks: data.forks_count,
    updatedAt: data.updated_at ?? "",
    isOrg: orgPart !== ownerLogin,
  };
}

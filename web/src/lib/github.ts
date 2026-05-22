/**
 * Client-safe GitHub utilities.
 * Only uses the token from server-side API routes — never exposes it to the browser.
 */
import { Octokit } from "@octokit/rest";

export function createOctokit(token: string) {
  return new Octokit({ auth: token });
}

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
  updatedAt: string;
}

export async function fetchRepos(token: string): Promise<RepoSummary[]> {
  const octokit = createOctokit(token);
  const { data } = await octokit.repos.listForAuthenticatedUser({
    type: "all",
    sort: "updated",
    per_page: 50,
  });
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    fullName: r.full_name,
    owner: r.owner.login,
    description: r.description,
    isPrivate: r.private,
    defaultBranch: r.default_branch,
    url: r.html_url,
    language: r.language ?? null,
    stars: r.stargazers_count,
    updatedAt: r.updated_at ?? "",
  }));
}

export async function fetchOrgs(token: string): Promise<Array<{ login: string; avatarUrl: string }>> {
  const octokit = createOctokit(token);
  const { data } = await octokit.orgs.listForAuthenticatedUser({ per_page: 50 });
  return data.map((o) => ({ login: o.login, avatarUrl: o.avatar_url }));
}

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

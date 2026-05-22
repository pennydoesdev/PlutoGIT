import { Octokit } from "@octokit/rest";

let _octokit: Octokit | null = null;

/**
 * Returns a shared Octokit instance.
 * Pass a token to override the default (useful for per-request auth in SaaS mode).
 */
export function getOctokit(token?: string): Octokit {
  if (token) {
    return new Octokit({ auth: token });
  }
  if (!_octokit) {
    const t = process.env.GITHUB_TOKEN;
    if (!t) {
      throw new Error(
        "GITHUB_TOKEN is not set. Add it to your .env file or pass a token explicitly."
      );
    }
    _octokit = new Octokit({ auth: t });
  }
  return _octokit;
}

/** Reset the cached instance (useful in tests or after token rotation). */
export function resetOctokit(): void {
  _octokit = null;
}

/**
 * Verify a token is valid and return the authenticated user's login.
 * Throws if the token is invalid or lacks permissions.
 */
export async function verifyToken(token: string): Promise<{ login: string; scopes: string[] }> {
  const octokit = new Octokit({ auth: token });
  const response = await octokit.request("GET /user");
  const scopeHeader = (response.headers as Record<string, string | undefined>)["x-oauth-scopes"] ?? "";
  const scopes = scopeHeader
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return { login: response.data.login, scopes };
}

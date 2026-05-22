import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

/**
 * Resolve the GitHub access token to use for an API request.
 *
 * Priority:
 *   1. OAuth access token from the current NextAuth session (logged-in user)
 *   2. GITHUB_TOKEN environment variable (fallback for headless deployments)
 *
 * Throws if neither is available.
 */
export async function resolveGitHubToken(): Promise<string> {
  const session = await getServerSession(authOptions);
  if (session?.accessToken) return session.accessToken;

  const envToken = process.env.GITHUB_TOKEN;
  if (envToken) return envToken;

  throw new Error(
    "Not authenticated. Sign in via GitHub OAuth or set GITHUB_TOKEN in your .env.local file."
  );
}

/**
 * Resolve committer identity.
 * Prefers the signed-in user's GitHub profile; falls back to env vars.
 */
export async function resolveCommitter(): Promise<{ name: string; email: string }> {
  const session = await getServerSession(authOptions);
  return {
    name:
      session?.user?.name ??
      process.env.GITHUB_COMMITTER_NAME ??
      "PlutoGIT Bot",
    email:
      session?.user?.email ??
      process.env.GITHUB_COMMITTER_EMAIL ??
      "plutogit@noreply.github.com",
  };
}

export function getPlutoGITServerUrl(): string | null {
  return process.env.PLUTOGIT_SERVER_URL ?? null;
}

export function getPlutoGITApiKey(): string | null {
  return process.env.PLUTOGIT_API_KEY ?? null;
}

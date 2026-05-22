/**
 * Centralized config for the web dashboard.
 * All environment variable access goes through this module.
 */

export function getGitHubToken(): string {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set in environment variables.");
  return token;
}

export function getPlutoGITServerUrl(): string | null {
  return process.env.PLUTOGIT_SERVER_URL ?? null;
}

export function getPlutoGITApiKey(): string | null {
  return process.env.PLUTOGIT_API_KEY ?? null;
}

export function getCommitterName(): string {
  return process.env.GITHUB_COMMITTER_NAME ?? "PlutoGIT Bot";
}

export function getCommitterEmail(): string {
  return process.env.GITHUB_COMMITTER_EMAIL ?? "plutogit@noreply.github.com";
}

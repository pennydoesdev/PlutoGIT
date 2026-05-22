import type { DefaultSession } from "next-auth";

/**
 * Extends next-auth's built-in Session and JWT types to carry the
 * GitHub OAuth access token and the user's GitHub login handle.
 *
 * These additions let server-side API routes call the GitHub API on
 * behalf of the logged-in user without a separate GITHUB_TOKEN env var.
 */
declare module "next-auth" {
  interface Session {
    /** GitHub OAuth access token — scopes: repo, read:org, user:email */
    accessToken: string;
    user: {
      /** GitHub username handle, e.g. "pennydoesdev" */
      login: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken: string;
    login: string;
  }
}

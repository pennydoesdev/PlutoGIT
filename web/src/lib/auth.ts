import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

/**
 * NextAuth configuration — GitHub OAuth provider.
 *
 * The access token is stored inside the encrypted JWT cookie so every
 * server-side API route can call the GitHub API on behalf of the signed-in
 * user.  No GITHUB_TOKEN env var is required when OAuth is active; it is
 * used only as a fallback for headless / CLI deployments.
 *
 * Scopes requested:
 *   repo        — read/write public & private repositories (required for push)
 *   read:org    — list org memberships and org repos
 *   write:org   — create repos inside orgs; required when the org has
 *                 "OAuth App access restrictions" enabled
 *   user:email  — read primary email for commit identity
 *
 * Note: existing users who signed in before write:org was added will need
 * to sign out and sign back in to grant the new scope.
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
      authorization: {
        params: {
          scope: "repo read:org write:org user:email",
        },
      },
    }),
  ],

  // JWT strategy keeps everything server-side — no database required.
  session: { strategy: "jwt" },

  pages: {
    signIn: "/login",
  },

  callbacks: {
    /**
     * Called whenever a JWT is created or updated.
     * On initial sign-in, `account` and `profile` are populated — we
     * extract the OAuth access token and GitHub login handle here.
     */
    async jwt({ token, account, profile }) {
      if (account?.access_token) {
        token.accessToken = account.access_token;
      }
      if (profile) {
        // GitHub profile includes a `login` field not in the OIDC spec.
        token.login = (profile as { login?: string }).login ?? "";
      }
      return token;
    },

    /**
     * Called whenever a Session is returned to the client.
     * We surface accessToken and login so components and API routes can
     * use them without re-reading the JWT manually.
     */
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      if (session.user) {
        session.user.login = token.login;
      }
      return session;
    },
  },
};

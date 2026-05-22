import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * NextAuth catch-all route.
 * Handles: /api/auth/signin, /api/auth/callback/github, /api/auth/signout, etc.
 */
const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };

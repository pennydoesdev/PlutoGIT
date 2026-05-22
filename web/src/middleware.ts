export { default } from "next-auth/middleware";

/**
 * Route protection via NextAuth middleware.
 *
 * Any path that matches `config.matcher` below requires an active session.
 * Unauthenticated requests are redirected to /login (configured in authOptions).
 *
 * Excluded from protection:
 *   /login            — the sign-in page itself
 *   /api/auth/*       — NextAuth's own endpoints (callback, csrf, etc.)
 *   /_next/*          — Next.js build assets
 *   /favicon.ico      — static asset
 */
export const config = {
  matcher: [
    "/((?!login|api/auth|_next/static|_next/image|favicon\\.ico).*)",
  ],
};

"use client";
import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";

/**
 * Client-side providers wrapper.
 * Wraps the app with NextAuth's SessionProvider so any client component
 * can call useSession() without additional setup.
 */
export function Providers({
  children,
  session,
}: {
  children: React.ReactNode;
  session: Session | null;
}) {
  return <SessionProvider session={session}>{children}</SessionProvider>;
}

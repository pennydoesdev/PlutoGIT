import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { verifyGitHubToken } from "@/lib/github";

/**
 * GET /api/github/verify
 * Returns the verification status of the current session's OAuth token.
 * Used by the Connections page to display scope and user info.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.accessToken) {
      return NextResponse.json({ success: false, error: "Not authenticated" }, { status: 401 });
    }
    const result = await verifyGitHubToken(session.accessToken);
    return NextResponse.json({ success: result.valid, data: result });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

/**
 * POST /api/github/verify
 * Verify an explicitly provided token (e.g. an additional PAT from the UI).
 */
export async function POST(request: Request) {
  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) {
      return NextResponse.json({ success: false, error: "token is required" }, { status: 400 });
    }
    const result = await verifyGitHubToken(token);
    return NextResponse.json({ success: result.valid, data: result });
  } catch (err: unknown) {
    return NextResponse.json({ success: false, error: (err as Error).message }, { status: 500 });
  }
}

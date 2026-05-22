import { NextResponse } from "next/server";
import { resolveGitHubToken } from "@/lib/config";
import { fetchOrgs } from "@/lib/github";

/**
 * GET /api/github/orgs
 * Returns all organizations the signed-in user belongs to,
 * enriched with org name, avatar, and description.
 */
export async function GET() {
  try {
    const token = await resolveGitHubToken();
    const orgs = await fetchOrgs(token);
    return NextResponse.json({ success: true, data: orgs });
  } catch (err: unknown) {
    const message = (err as Error).message;
    const status = message.includes("Not authenticated") ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

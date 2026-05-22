import { NextResponse } from "next/server";
import { resolveGitHubToken } from "@/lib/config";
import { fetchRepos, fetchOrgs } from "@/lib/github";

export async function GET(request: Request) {
  try {
    const token = await resolveGitHubToken();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") ?? "repos";

    if (type === "orgs") {
      const orgs = await fetchOrgs(token);
      return NextResponse.json({ success: true, data: orgs });
    }

    const repos = await fetchRepos(token);
    return NextResponse.json({ success: true, data: repos });
  } catch (err: unknown) {
    const message = (err as Error).message;
    const status = message.includes("Not authenticated") ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

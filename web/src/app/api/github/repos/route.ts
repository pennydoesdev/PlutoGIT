import { NextResponse } from "next/server";
import { getGitHubToken } from "@/lib/config";
import { fetchRepos, fetchOrgs } from "@/lib/github";

export async function GET(request: Request) {
  try {
    const token = getGitHubToken();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") ?? "repos";

    if (type === "orgs") {
      const orgs = await fetchOrgs(token);
      return NextResponse.json({ success: true, data: orgs });
    }

    const repos = await fetchRepos(token);
    return NextResponse.json({ success: true, data: repos });
  } catch (err: unknown) {
    return NextResponse.json(
      { success: false, error: (err as Error).message },
      { status: 500 }
    );
  }
}

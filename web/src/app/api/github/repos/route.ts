import { NextRequest, NextResponse } from "next/server";
import { resolveGitHubToken } from "@/lib/config";
import { fetchRepos, fetchOrgRepos, createRepo } from "@/lib/github";

/**
 * GET /api/github/repos
 *   ?owner=orgname  → list repos for that org
 *   (no params)     → list all repos accessible to the signed-in user
 */
export async function GET(request: NextRequest) {
  try {
    const token = await resolveGitHubToken();
    const owner = request.nextUrl.searchParams.get("owner");

    const repos = owner
      ? await fetchOrgRepos(token, owner)
      : await fetchRepos(token);

    return NextResponse.json({ success: true, data: repos });
  } catch (err: unknown) {
    const message = (err as Error).message;
    const status = message.includes("Not authenticated") ? 401 : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

/**
 * POST /api/github/repos
 * Create a new repository under the authenticated user or an org.
 *
 * Body:
 *   name            string   required
 *   description     string   optional
 *   isPrivate       boolean  default false
 *   org             string   optional — creates under this org
 *   autoInit        boolean  default true
 *   gitignoreTemplate string optional
 *   licenseTemplate   string optional
 */
export async function POST(request: NextRequest) {
  try {
    const token = await resolveGitHubToken();
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      isPrivate?: boolean;
      org?: string;
      autoInit?: boolean;
      gitignoreTemplate?: string;
      licenseTemplate?: string;
    };

    if (!body.name?.trim()) {
      return NextResponse.json(
        { success: false, error: "Repository name is required." },
        { status: 400 }
      );
    }

    const repo = await createRepo(token, {
      name: body.name.trim(),
      description: body.description?.trim(),
      isPrivate: body.isPrivate ?? false,
      org: body.org?.trim() || undefined,
      autoInit: body.autoInit ?? true,
      gitignoreTemplate: body.gitignoreTemplate || undefined,
      licenseTemplate: body.licenseTemplate || undefined,
    });

    return NextResponse.json({ success: true, data: repo }, { status: 201 });
  } catch (err: unknown) {
    const message = (err as Error).message;
    const status = message.includes("Not authenticated")
      ? 401
      : message.includes("already exists") || message.includes("name already exists")
      ? 409
      : 500;
    return NextResponse.json({ success: false, error: message }, { status });
  }
}

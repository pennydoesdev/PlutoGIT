import { NextRequest, NextResponse } from "next/server";
import { verifyGitHubToken } from "@/lib/github";

export async function POST(request: NextRequest) {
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

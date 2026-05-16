import { NextRequest, NextResponse } from "next/server";
import { fetchRepoContext, parseGitHubUrl } from "@/lib/github";

export async function POST(req: NextRequest) {
  try {
    const { repoUrl } = await req.json();
    if (!repoUrl) {
      return NextResponse.json({ error: "repoUrl is required" }, { status: 400 });
    }
    const { owner, repo } = parseGitHubUrl(repoUrl);
    const context = await fetchRepoContext(owner, repo);
    return NextResponse.json({ success: true, context });
  } catch (err: any) {
    console.error("[GitHub API Error]", err.message);
    return NextResponse.json(
      { error: err.message || "Failed to fetch repo" },
      { status: 500 }
    );
  }
}
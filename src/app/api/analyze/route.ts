import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { parseGitHubUrl, fetchRepoContext } from "@/lib/github";
import { getBobReport } from "@/lib/bob";

export async function POST(req: NextRequest) {
  try {
    const { repoUrl } = await req.json();
    if (!repoUrl) {
      return NextResponse.json({ error: "repoUrl is required" }, { status: 400 });
    }

    const { owner, repo } = parseGitHubUrl(repoUrl);
    const repoContext = await fetchRepoContext(owner, repo);
    const bobReport = await getBobReport(repoUrl);

    return NextResponse.json({
      success: true,
      report: bobReport,
      meta: {
        owner,
        repo,
        totalFiles: repoContext.totalFiles,
        fetchedFiles: repoContext.fetchedFiles,
        fileTree: repoContext.tree,
      },
    });
  } catch (err: any) {
    console.error("[Analyze Error]", err.message);
    return NextResponse.json(
      { error: err.message || "Analysis failed" },
      { status: 500 }
    );
  }
}
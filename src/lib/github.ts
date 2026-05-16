// src/lib/github.ts
// SERVER-ONLY — never import this in client components
import "server-only"; // ← hard guardrail: Next.js will throw a build error
                      //   if this file is ever imported client-side

import { Buffer } from "buffer";
import { Octokit } from "octokit";
import type { RepoFile, RepoContext } from "./types";

// Ensure TypeScript knows about process.env in environments without @types/node
declare const process: {
  env: {
    GITHUB_TOKEN?: string;
    [key: string]: string | undefined;
  };
};

// ─── Fix #1 + #3: Validate token exists at startup, not at request time ───────
function createOctokitClient(): Octokit {
  const token = process.env.GITHUB_TOKEN;

  if (!token) {
    throw new Error(
      "[OnboardIQ] GITHUB_TOKEN is not set in .env.local. " +
      "GitHub API will be rate-limited to 60 req/hr without auth. " +
      "Add GITHUB_TOKEN=ghp_... to your .env.local file."
    );
  }

  return new Octokit({ auth: token });
}

// Instantiate once at module load — throws immediately if token missing
// rather than failing silently on the 61st request
const octokit = createOctokitClient();

// ─── File filtering ────────────────────────────────────────────────────────────
const ALLOWED_EXTENSIONS = new Set([
  ".py", ".js", ".ts", ".tsx", ".jsx",
  ".yml", ".yaml", ".toml", ".cfg", ".ini",
  ".md", ".txt", ".json", ".env.example",
  ".sql", ".sh", ".dockerfile",
]);

const SKIP_PATHS = new Set([
  "node_modules", ".git", "__pycache__", ".pytest_cache",
  "venv", ".venv", "dist", "build", ".next",
  "package-lock.json", "yarn.lock", "poetry.lock",
  ".gitignore", ".pre-commit-config.yaml",
]);

function shouldSkip(path: string): boolean {
  const parts = path.split("/");
  if (parts.some((p) => SKIP_PATHS.has(p))) return true;
  const lastSegment = path.split("/").pop() ?? "";
  // Allow extensionless files like Dockerfile, Makefile
  if (!lastSegment.includes(".")) return false;
  const ext = "." + lastSegment.split(".").pop();
  return !ALLOWED_EXTENSIONS.has(ext);
}

// ─── URL parser ────────────────────────────────────────────────────────────────
export function parseGitHubUrl(url: string): { owner: string; repo: string } {
  const match = url.match(/github\.com\/([^/]+)\/([^/\s#?]+)/);
  if (!match) {
    throw new Error(
      `Invalid GitHub URL: "${url}". Expected format: https://github.com/owner/repo`
    );
  }
  return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
}

// ─── Main fetch function ───────────────────────────────────────────────────────
export async function fetchRepoContext(
  owner: string,
  repo: string
): Promise<RepoContext> {
  // 1. Repo metadata
  const { data: repoData } = await octokit.rest.repos.get({ owner, repo });

  // 2. Full recursive file tree
  const { data: treeData } = await octokit.rest.git.getTree({
    owner,
    repo,
    tree_sha: repoData.default_branch,
    recursive: "true",
  });

  const allPaths = treeData.tree
    .filter((item) => item.type === "blob" && item.path)
    .map((item) => item.path!);

  // 3. Filter to relevant files, cap at 60
  const filesToFetch = allPaths.filter((p) => !shouldSkip(p)).slice(0, 60);

  // 4. Fetch contents in batches of 10
  const files: RepoFile[] = [];
  const BATCH_SIZE = 10;

  for (let i = 0; i < filesToFetch.length; i += BATCH_SIZE) {
    const batch = filesToFetch.slice(i, i + BATCH_SIZE);

    const results = await Promise.allSettled(
      batch.map(async (path): Promise<RepoFile | null> => {
        const { data } = await octokit.rest.repos.getContent({
          owner,
          repo,
          path,
        });

        if (!("content" in data) || data.encoding !== "base64") return null;

        const content = Buffer.from(data.content, "base64").toString("utf-8");

        return {
          path,
          content: content.length > 15000
            ? content.slice(0, 15000) + "\n... [truncated]"
            : content,
          size: content.length,
        };
      })
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        files.push(result.value);
      }
      // Silently skip failed individual files — don't crash the whole fetch
    }
  }

  return {
    owner,
    repo,
    description: repoData.description ?? "",
    tree: allPaths,
    files,
    totalFiles: allPaths.length,
    fetchedFiles: files.length,
  };
}
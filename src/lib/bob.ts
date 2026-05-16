import "server-only";
import type { OnboardReport } from "./types";
import { normalizeBobReport } from "./normalize";

export async function getBobReport(repoUrl: string): Promise<OnboardReport> {
  try {
    const [architecture, glossary, checklist] = await Promise.all([
      import("../data/bob-architecture.json"),
      import("../data/bob-glossary.json"),
      import("../data/bob-checklist.json"),
    ]);

    return normalizeBobReport(
      architecture.default,
      glossary.default,
      checklist.default,
      repoUrl
    );
  } catch (err: any) {
    throw new Error(`Failed to load Bob report: ${err.message}`);
  }
}
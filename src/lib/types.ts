// src/lib/types.ts

export interface RepoFile {
  path: string;
  content: string;
  size: number;
}

export interface RepoContext {
  owner: string;
  repo: string;
  description: string;
  tree: string[];
  files: RepoFile[];
  totalFiles: number;
  fetchedFiles: number;
}

// ─── Bob Architecture Types (matches bob-architecture.json) ───────────────────

export interface DataFlowStep {
  step: string;
}

export interface ArchitectureComponent {
  name: string;
  technology: string;
  location?: string;
  port?: number;
  purpose: string;        // we'll derive this from the component data
  keyFiles: string[];     // we'll derive this too
  dependsOn: string[];
}

export interface ArchitectureSummary {
  pattern: string;
  dataFlow: string[];
  components: ArchitectureComponent[];
}

// ─── Bob Glossary Types (matches bob-glossary.json) ──────────────────────────

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: "domain" | "technology" | "metric" | "pattern";
  location?: string;
}

// ─── Bob Checklist Types (matches bob-checklist.json) ────────────────────────

export interface OnboardingStep {
  order: number;
  phase: string;
  title: string;
  description: string;
  files: string[];
  estimatedTime: string;
  status: "completed" | "in-progress" | "pending";
}

// ─── Master Report (what the UI consumes) ─────────────────────────────────────

export interface OnboardReport {
  repoUrl: string;
  repoName: string;
  generatedAt: string;
  projectDescription: string;
  quickStart: Record<string, string>;
  architecture: ArchitectureSummary;
  onboardingChecklist: OnboardingStep[];
  glossary: GlossaryTerm[];
  rawBobOutput: string;
}
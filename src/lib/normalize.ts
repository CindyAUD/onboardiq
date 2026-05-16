import type {
  OnboardReport,
  ArchitectureComponent,
  OnboardingStep,
  GlossaryTerm,
} from "./types";

function normalizeArchitecture(raw: any): OnboardReport["architecture"] {
  const dataFlow: string[] = raw.architecture?.data_flow ?? [];
  const componentMap: Record<string, any> = raw.components ?? {};

  const dependsOnMap: Record<string, string[]> = {
    event_producer: ["message_broker"],
    stream_processor: ["message_broker", "storage"],
    api_layer: ["storage", "analytics_engine"],
    dashboard: ["api_layer"],
    monitoring: ["event_producer", "stream_processor"],
    load_testing: ["message_broker", "api_layer"],
    analytics_engine: ["storage"],
  };

  const purposes: Record<string, string> = {
    message_broker: "Routes auction events between producers and consumers",
    event_producer: "Validates and publishes auction events to the stream",
    stream_processor: "Enriches, aggregates, and stores processed events",
    storage: "Persists processed events in columnar Parquet format",
    analytics_engine: "Executes fast analytical queries over Parquet files",
    api_layer: "Exposes analytics data via REST endpoints",
    dashboard: "Visualises real-time auction metrics with auto-refresh",
    monitoring: "Tracks system health via Prometheus and Grafana",
    load_testing: "Simulates realistic auction traffic for performance testing",
  };

  const components: ArchitectureComponent[] = Object.entries(componentMap).map(
    ([key, value]: [string, any]) => {
      const keyFiles: string[] = [];
      if (value.location) keyFiles.push(value.location);
      if (value.components) {
        Object.values(value.components).forEach((sub: any) => {
          if (sub?.file) keyFiles.push(sub.file);
        });
      }

      return {
        name: formatName(key),
        technology: value.technology ?? "Unknown",
        location: value.location,
        port: value.port,
        purpose: value.rationale ?? purposes[key] ?? "Core system component",
        keyFiles: keyFiles.slice(0, 4),
        dependsOn: (dependsOnMap[key] ?? []).map(formatName),
      };
    }
  );

  return {
    pattern: raw.architecture?.pattern ?? "Event-Driven Pipeline",
    dataFlow,
    components,
  };
}

function formatName(key: string): string {
  return key
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function normalizeGlossary(raw: any): GlossaryTerm[] {
  const terms: GlossaryTerm[] = [];
  const domain = raw.domain_terminology ?? {};

  [
    ...(domain.core_concepts ?? []),
    ...(domain.event_types ?? []),
    ...(domain.processing_concepts ?? []),
    ...(domain.analytics_metrics ?? []),
  ].forEach((item: any) => {
    terms.push({
      term: item.term,
      definition: item.definition,
      category: item.type?.includes("metric") ? "metric" : "domain",
      location: item.location,
    });
  });

  Object.values(raw.technology_glossary ?? {}).forEach((item: any) => {
    if (item?.term && item?.definition) {
      terms.push({
        term: item.term,
        definition: item.definition,
        category: "technology",
        location: item.location,
      });
    }
  });

  return terms;
}

function normalizeChecklist(raw: any): OnboardingStep[] {
  const steps: OnboardingStep[] = [];
  const phases = raw.onboarding_checklist ?? {};
  let order = 1;

  const phaseFileHints: Record<string, string[]> = {
    phase_1: ["schemas/events.py", "docker-compose.yml", "README.md"],
    phase_2: ["producer/main.py", "schemas/events.py"],
    phase_3: ["faust_app/app/consumer.py", "faust_app/app/enrichment.py", "faust_app/app/aggregator.py", "faust_app/app/sink.py"],
    phase_4: ["api/main.py"],
    phase_5: ["dashboard/main.py"],
  };

  const phaseTimings: Record<string, string> = {
    phase_1: "20 minutes",
    phase_2: "25 minutes",
    phase_3: "30 minutes",
    phase_4: "20 minutes",
    phase_5: "15 minutes",
  };

  Object.entries(phases).forEach(([phaseKey, phase]: [string, any]) => {
    const tasks = phase.tasks ?? phase.agents ?? [];
    const description = tasks
      .map((t: any) => `- ${t.task ?? t.name}: ${t.description ?? ""}`)
      .join("\n");

    steps.push({
      order: order++,
      phase: phase.name ?? phaseKey,
      title: phase.name ?? formatName(phaseKey),
      description: description || phase.name,
      files: phaseFileHints[phaseKey] ?? [],
      estimatedTime: phaseTimings[phaseKey] ?? "20 minutes",
      status: "completed",
    });
  });

  return steps;
}

export function normalizeBobReport(
  architectureRaw: any,
  glossaryRaw: any,
  checklistRaw: any,
  repoUrl: string
): OnboardReport {
  return {
    repoUrl,
    repoName: architectureRaw.project?.name ?? "Unknown Project",
    generatedAt: new Date().toISOString(),
    projectDescription: architectureRaw.project?.description ?? "",
    quickStart: {
      step1: checklistRaw.quick_start?.step_1 ?? "docker compose up -d",
      step2: checklistRaw.quick_start?.step_2 ?? "python -m producer.main 10",
      api: checklistRaw.quick_start?.services?.api ?? "",
      docs: checklistRaw.quick_start?.services?.docs ?? "",
      dashboard: checklistRaw.quick_start?.services?.dashboard ?? "",
    },
    architecture: normalizeArchitecture(architectureRaw),
    onboardingChecklist: normalizeChecklist(checklistRaw),
    glossary: normalizeGlossary(glossaryRaw),
    rawBobOutput: JSON.stringify(
      { architectureRaw, glossaryRaw, checklistRaw },
      null,
      2
    ),
  };
}
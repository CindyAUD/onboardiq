"use client";
import { useEffect, useState } from "react";
import type { OnboardReport } from "@/lib/types";

export default function ReportPage() {
  const [data, setData] = useState<{ report: OnboardReport; meta: any } | null>(null);
  const [activeTab, setActiveTab] = useState<"flow" | "architecture" | "checklist" | "glossary">("flow");
  const [glossarySearch, setGlossarySearch] = useState("");

  useEffect(() => {
    const stored = sessionStorage.getItem("onboardiq-report");
    if (stored) setData(JSON.parse(stored));
  }, []);

  if (!data) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-400 text-base animate-pulse">Loading report...</div>
      </div>
    );
  }

  const { report, meta } = data;

  const tabs = [
    { id: "flow", label: "Data Flow", count: report.architecture.dataFlow.length },
    { id: "architecture", label: "Architecture", count: report.architecture.components.length },
    { id: "checklist", label: "Onboarding", count: report.onboardingChecklist.length },
    { id: "glossary", label: "Glossary", count: report.glossary.length },
  ] as const;

  const filteredGlossary = report.glossary.filter(
    (t) =>
      t.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
      t.definition.toLowerCase().includes(glossarySearch.toLowerCase())
  );

  const categoryColors: Record<string, string> = {
    domain: "bg-blue-50 text-blue-700 border-blue-200",
    technology: "bg-purple-50 text-purple-700 border-purple-200",
    metric: "bg-emerald-50 text-emerald-700 border-emerald-200",
    pattern: "bg-amber-50 text-amber-700 border-amber-200",
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">

      {/* Nav */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0F62FE] flex items-center justify-center text-white text-lg font-bold">
              IQ
            </div>
            <span className="font-semibold text-gray-900 text-lg">OnboardIQ</span>
          </div>
          <a href="/" className="text-[#0F62FE] hover:underline text-sm font-medium">
            ← New Analysis
          </a>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-10">

        {/* Hero */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mb-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <span className="px-3 py-1 rounded-full bg-blue-50 text-[#0F62FE] text-sm font-semibold border border-blue-200">
              IBM Bob Analysis
            </span>
            <span className="text-gray-400 text-sm">
              {new Date(report.generatedAt).toLocaleDateString("en-GB", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-3">
            {report.repoName}
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed max-w-3xl mb-8">
            {report.projectDescription}
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total Files", value: meta.totalFiles },
              { label: "Components", value: report.architecture.components.length },
              { label: "Onboarding Steps", value: report.onboardingChecklist.length },
              { label: "Glossary Terms", value: report.glossary.length },
            ].map((s) => (
              <div key={s.label} className="rounded-xl bg-gray-50 border border-gray-200 px-5 py-4">
                <div className="text-3xl font-extrabold text-[#0F62FE]">{s.value}</div>
                <div className="text-gray-500 text-sm font-medium mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Start */}
        <div className="bg-gray-900 rounded-2xl p-6 mb-6">
          <h2 className="text-xs font-mono text-gray-400 uppercase tracking-widest mb-4">
            Quick Start
          </h2>
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            {[report.quickStart.step1, report.quickStart.step2].map((cmd, i) => (
              <div key={i} className="flex-1 flex items-center gap-3 rounded-xl bg-gray-800 border border-gray-700 px-5 py-3">
                <span className="text-[#0F62FE] font-mono font-bold text-sm">{i + 1}</span>
                <code className="text-green-400 font-mono text-sm">{cmd}</code>
              </div>
            ))}
          </div>
          {report.quickStart.api && (
            <div className="flex flex-wrap gap-2">
              {[
                { label: "API", url: report.quickStart.api },
                { label: "Docs", url: report.quickStart.docs },
                { label: "Dashboard", url: report.quickStart.dashboard },
              ].filter((s) => s.url).map((s) => (
                <span key={s.label} className="px-3 py-1.5 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 text-sm font-mono">
                  <span className="text-gray-500">{s.label}:</span> {s.url}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 flex items-center gap-2 border ${
                activeTab === tab.id
                  ? "bg-[#0F62FE] text-white border-[#0F62FE] shadow-lg shadow-blue-200"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[#0F62FE] hover:text-[#0F62FE]"
              }`}
            >
              {tab.label}
              <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                activeTab === tab.id ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Tab: Data Flow */}
        {activeTab === "flow" && (
          <div className="bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-2">End-to-End Pipeline</h2>
            <p className="text-gray-500 text-sm mb-8">{report.architecture.pattern}</p>
            <div className="flex flex-col gap-0">
              {report.architecture.dataFlow.map((step, i) => (
                <div key={i} className="flex items-start gap-5">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-full border-2 border-[#0F62FE] bg-blue-50 flex items-center justify-center text-[#0F62FE] text-sm font-extrabold shrink-0">
                      {i + 1}
                    </div>
                    {i < report.architecture.dataFlow.length - 1 && (
                      <div className="w-0.5 h-10 bg-blue-100" />
                    )}
                  </div>
                  <div className="pb-4 pt-2">
                    <div className="text-gray-900 font-semibold text-base">{step}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab: Architecture */}
        {activeTab === "architecture" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.architecture.components.map((comp) => (
              <div key={comp.name} className="bg-white rounded-2xl border border-gray-200 p-6 hover:border-[#0F62FE] hover:shadow-md transition-all duration-200 shadow-sm">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-bold text-gray-900 text-base">{comp.name}</h3>
                  {comp.port && (
                    <span className="text-xs font-mono text-gray-400 border border-gray-200 px-2 py-0.5 rounded-lg bg-gray-50">
                      :{comp.port}
                    </span>
                  )}
                </div>
                <p className="text-gray-500 text-sm leading-relaxed mb-4">{comp.purpose}</p>
                <div className="space-y-1 mb-3">
                  <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Technology</div>
                  <div className="text-[#0F62FE] text-sm font-mono font-medium">{comp.technology}</div>
                </div>
                {comp.keyFiles.length > 0 && (
                  <div className="space-y-1 mb-3">
                    <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Key Files</div>
                    {comp.keyFiles.map((f) => (
                      <div key={f} className="text-emerald-600 text-xs font-mono truncate">{f}</div>
                    ))}
                  </div>
                )}
                {comp.dependsOn.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {comp.dependsOn.map((dep) => (
                      <span key={dep} className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-[#0F62FE] font-medium border border-blue-100">
                        {dep}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Tab: Checklist */}
        {activeTab === "checklist" && (
          <div className="space-y-4">
            {report.onboardingChecklist.map((step) => (
              <div key={step.order} className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:border-[#0F62FE] transition-all duration-200">
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-2xl bg-[#0F62FE] flex items-center justify-center text-white font-extrabold text-lg shrink-0">
                    {step.order}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                      <h3 className="font-bold text-gray-900 text-base">{step.title}</h3>
                      <span className="text-xs font-medium text-gray-500 border border-gray-200 px-3 py-1 rounded-full bg-gray-50">
                        {step.estimatedTime}
                      </span>
                      <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                        ✓ Complete
                      </span>
                    </div>
                    <div className="text-gray-500 text-sm leading-relaxed whitespace-pre-line mb-4">
                      {step.description}
                    </div>
                    {step.files.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {step.files.map((f) => (
                          <span key={f} className="text-xs font-mono px-3 py-1.5 rounded-lg bg-gray-900 text-green-400 border border-gray-800">
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab: Glossary */}
        {activeTab === "glossary" && (
          <div>
            <input
              type="text"
              value={glossarySearch}
              onChange={(e) => setGlossarySearch(e.target.value)}
              placeholder="Search terms and definitions..."
              className="w-full mb-5 px-5 py-3.5 rounded-xl border-2 border-gray-200 bg-white text-gray-900 placeholder:text-gray-300 text-base outline-none focus:border-[#0F62FE] transition-colors shadow-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredGlossary.map((term) => (
                <div key={term.term} className="bg-white rounded-2xl border border-gray-200 p-5 hover:border-[#0F62FE] hover:shadow-md transition-all duration-200 shadow-sm">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h3 className="font-bold text-gray-900 text-base font-mono">{term.term}</h3>
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-semibold shrink-0 ${categoryColors[term.category] ?? categoryColors.domain}`}>
                      {term.category}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm leading-relaxed">{term.definition}</p>
                  {term.location && (
                    <p className="text-gray-300 text-xs font-mono mt-3">{term.location}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-gray-200 flex items-center justify-between">
          <span className="text-gray-400 text-sm">
            Analysis generated by IBM Bob · {meta.fetchedFiles} files read
          </span>
          <a
            href={report.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#0F62FE] hover:underline text-sm font-medium"
          >
            View on GitHub →
          </a>
        </div>
      </div>
    </main>
  );
}
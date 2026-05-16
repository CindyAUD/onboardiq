"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleAnalyze = async () => {
    if (!repoUrl.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error || "Analysis failed");
        return;
      }
      sessionStorage.setItem("onboardiq-report", JSON.stringify(data));
      sessionStorage.setItem("onboardiq-repo", repoUrl);
      router.push("/report/generated");
    } catch {
      setError("Something went wrong. Check the repo URL and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-gray-900 flex flex-col">

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0F62FE] flex items-center justify-center text-white text-sm font-bold">
            IQ
          </div>
          <span className="font-semibold text-gray-900 text-lg tracking-tight">OnboardIQ</span>
        </div>
        <span className="text-sm text-gray-400 font-medium">Powered by IBM Bob</span>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-20">

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#0F62FE] text-sm font-medium mb-8">
          <span className="w-2 h-2 rounded-full bg-[#0F62FE] animate-pulse" />
          AI-Powered Codebase Intelligence
        </div>

        <h1 className="text-6xl sm:text-7xl font-extrabold tracking-tight mb-6 leading-tight text-gray-900">
          Understand any<br />
          <span className="text-[#0F62FE]">codebase instantly</span>
        </h1>

        <p className="text-gray-500 text-xl max-w-2xl mb-12 leading-relaxed">
          Paste a GitHub repo URL. IBM Bob reads the entire codebase and generates
          an interactive onboarding guide — architecture map, checklist, and glossary.
        </p>

        {/* Input */}
        <div className="w-full max-w-2xl">
          <div className="flex gap-3 p-2 rounded-2xl border-2 border-gray-200 bg-white shadow-sm focus-within:border-[#0F62FE] transition-colors">
            <input
              type="text"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
              placeholder="https://github.com/owner/repository"
              className="flex-1 bg-transparent px-4 py-3 text-base font-mono text-gray-800 placeholder:text-gray-300 outline-none"
            />
            <button
              onClick={handleAnalyze}
              disabled={loading || !repoUrl.trim()}
              className="px-8 py-3 rounded-xl bg-[#0F62FE] hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-base font-semibold transition-all duration-200 whitespace-nowrap shadow-lg shadow-blue-200"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                  Analyzing...
                </span>
              ) : "Analyze Repo →"}
            </button>
          </div>

          {error && (
            <p className="mt-3 text-red-500 text-sm font-medium text-left px-2">✗ {error}</p>
          )}

          <p className="mt-4 text-gray-400 text-sm font-mono">
            Try: github.com/CindyAUD/real-time-auction-analytics
          </p>
        </div>

        {/* Stats */}
        <div className="mt-20 grid grid-cols-3 gap-12 text-center">
          {[
            { value: "< 2 min", label: "Time to insights" },
            { value: "4 outputs", label: "Architecture · Checklist · Glossary · Flow" },
            { value: "IBM Bob", label: "Agentic AI engine" },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-3xl font-extrabold text-[#0F62FE]">{stat.value}</div>
              <div className="text-gray-400 text-sm mt-1 font-medium">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
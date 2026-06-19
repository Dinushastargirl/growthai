"use client";

import { useCallback, useEffect, useState } from "react";
import BusinessForm, { DEFAULT_FORM } from "@/components/BusinessForm";
import LoadingOverlay from "@/components/LoadingOverlay";
import ResultsDashboard from "@/components/ResultsDashboard";
import type {
  AnalysisResult,
  BusinessFormData,
  StoredReport,
} from "@/types/analysis";
import { STORAGE_KEY } from "@/types/analysis";

export default function HomePage() {
  const [formData, setFormData] = useState<BusinessFormData>(DEFAULT_FORM);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"form" | "results">("form");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed: StoredReport = JSON.parse(stored);
        if (parsed.formData && parsed.result) {
          setFormData(parsed.formData);
          setResult(parsed.result);
          setView("results");
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const saveReport = useCallback(
    (data: BusinessFormData, analysis: AnalysisResult) => {
      const report: StoredReport = {
        formData: data,
        result: analysis,
        generatedAt: new Date().toISOString(),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
    },
    [],
  );

  const analyze = useCallback(
    async (data: BusinessFormData, isRegen = false) => {
      if (isRegen) {
        setIsRegenerating(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error || "Analysis failed");
        }

        setResult(payload);
        setView("results");
        saveReport(data, payload);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
        setIsRegenerating(false);
      }
    },
    [saveReport],
  );

  const handleSubmit = () => analyze(formData);
  const handleRegenerate = () => analyze(formData, true);
  const handleNewReport = () => {
    setView("form");
    setResult(null);
    setError(null);
  };

  return (
    <>
      {isLoading && <LoadingOverlay businessName={formData.businessName} />}

      <div className="relative min-h-screen bg-slate-50">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl" />
          <div className="absolute -right-40 top-20 h-80 w-80 rounded-full bg-violet-100/40 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-teal-100/30 blur-3xl" />
        </div>

        <header className="relative border-b border-slate-200/60 bg-white/70 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-md shadow-indigo-200">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold tracking-tight text-slate-900">
                  GrowthPilot AI
                </p>
                <p className="text-xs text-slate-500">SME Health Check</p>
              </div>
            </div>
            {view === "results" && (
              <button
                onClick={handleNewReport}
                className="text-sm font-medium text-indigo-600 transition hover:text-indigo-800"
              >
                ← Back to form
              </button>
            )}
          </div>
        </header>

        <main className="relative mx-auto max-w-5xl px-6 py-10">
          {view === "form" ? (
            <div className="mx-auto max-w-2xl">
              <div className="mb-8 text-center">
                <span className="mb-4 inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">
                  AI-Powered Business Diagnosis
                </span>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Get your business health report in{" "}
                  <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
                    under 1 minute
                  </span>
                </h1>
                <p className="mt-3 text-base text-slate-500">
                  Tell us about your business and receive a tailored growth plan
                  with actionable quick wins and a 90-day roadmap.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
                <BusinessForm
                  formData={formData}
                  onChange={setFormData}
                  onSubmit={handleSubmit}
                  isLoading={isLoading}
                />
              </div>

              {error && (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>
          ) : (
            result && (
              <ResultsDashboard
                result={result}
                formData={formData}
                onRegenerate={handleRegenerate}
                onNewReport={handleNewReport}
                isRegenerating={isRegenerating}
              />
            )
          )}

          {view === "results" && error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}
        </main>

        <footer className="relative border-t border-slate-200/60 py-6 text-center text-xs text-slate-400">
          GrowthPilot AI · Built for SMEs · Powered by OpenAI
        </footer>
      </div>
    </>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import BusinessForm from "@/components/BusinessForm";
import { DEFAULT_FORM } from "@/lib/constants";
import LoadingOverlay from "@/components/LoadingOverlay";
import ResultsDashboard from "@/components/ResultsDashboard";
import type {
  AnalysisResult,
  BusinessFormData,
} from "@/types/analysis";
import { getDbService, isUsingCloudDb } from "@/lib/db";
import type { DiagnosisRecord } from "@/lib/db";

export default function HomePage() {
  const [formData, setFormData] = useState<BusinessFormData>(DEFAULT_FORM);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<"form" | "results">("form");

  // Custom API key states for demo environments
  const [customApiKey, setCustomApiKey] = useState("");
  const [showSettings, setShowSettings] = useState(false);
  const [apiKeyError, setApiKeyError] = useState(false);

  // Business Memory states
  const [pastDiagnoses, setPastDiagnoses] = useState<DiagnosisRecord[]>([]);
  const [activeDiagnosisId, setActiveDiagnosisId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<"info" | number>("info");
  const [cloudDbActive, setCloudDbActive] = useState(false);

  const loadHistory = useCallback(async () => {
    try {
      const db = getDbService();
      const list = await db.getDiagnoses();
      setPastDiagnoses(list);
      setCloudDbActive(isUsingCloudDb());
    } catch (e) {
      console.error("Failed to load history", e);
    }
  }, []);

  // Load state and settings on mount
  useEffect(() => {
    loadHistory();

    // Load custom API key
    try {
      const savedKey = localStorage.getItem("growth-diagnosis-custom-key");
      if (savedKey) {
        setCustomApiKey(savedKey);
      }
    } catch (e) {
      console.error("Failed to read custom key", e);
    }
  }, [loadHistory]);

  const saveApiKey = (key: string) => {
    setCustomApiKey(key);
    try {
      localStorage.setItem("growth-diagnosis-custom-key", key);
    } catch (e) {
      console.error("Failed to save custom key", e);
    }
  };

  const analyze = useCallback(
    async (data: BusinessFormData, activeAnswers: Record<string, string>, isRegen = false) => {
      if (isRegen) {
        setIsRegenerating(true);
      } else {
        setIsLoading(true);
      }
      setError(null);
      setApiKeyError(false);

      try {
        const headers: Record<string, string> = { "Content-Type": "application/json" };
        if (customApiKey.trim()) {
          headers["x-openai-api-key"] = customApiKey.trim();
        }

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers,
          body: JSON.stringify({ formData: data, answers: activeAnswers }),
        });

        const payload = await response.json();

        if (!response.ok) {
          if (payload.error === "API_KEY_MISSING") {
            setApiKeyError(true);
            setShowSettings(true);
            throw new Error(payload.message || "OpenAI API key is missing.");
          }
          throw new Error(payload.error || "Analysis failed");
        }

        // Save report to database/local storage
        const db = getDbService();
        const savedRecord = await db.saveDiagnosis({
          businessName: data.businessName,
          industry: data.industry,
          businessSize: data.businessSize,
          answers: activeAnswers,
          result: payload,
        });

        setResult(payload);
        setActiveDiagnosisId(savedRecord.id);
        setView("results");
        
        // Clean draft answers and reload history
        localStorage.removeItem("growth-diagnosis-temp-answers");
        await loadHistory();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setIsLoading(false);
        setIsRegenerating(false);
      }
    },
    [customApiKey, loadHistory],
  );

  const handleSubmit = (activeAnswers: Record<string, string>) => {
    setAnswers(activeAnswers);
    analyze(formData, activeAnswers);
  };
  
  const handleRegenerate = () => analyze(formData, answers, true);
  
  const handleNewReport = () => {
    setView("form");
    setResult(null);
    setActiveDiagnosisId(null);
    setError(null);
    setAnswers({});
    localStorage.removeItem("growth-diagnosis-temp-answers");
  };

  const handleSelectPastReport = (record: DiagnosisRecord) => {
    setFormData({
      businessName: record.businessName,
      industry: record.industry,
      businessSize: record.businessSize,
    });
    setAnswers(record.answers);
    setResult(record.result);
    setActiveDiagnosisId(record.id);
    setView("results");
    setError(null);
  };

  const handleDeletePastReport = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid loading the report
    try {
      const db = getDbService();
      await db.deleteDiagnosis(id);
      await loadHistory();
      
      // If deleted current viewed record, return to form setup
      if (activeDiagnosisId === id) {
        handleNewReport();
      }
    } catch (err) {
      console.error("Failed to delete record", err);
    }
  };

  // Helper to format timestamps
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  // Get status color matching thresholds: 0-40 Critical, 41-70 Stable, 71+ Healthy
  const getDotColor = (score: number) => {
    if (score >= 71) return "bg-emerald-500";
    if (score >= 41) return "bg-amber-500";
    return "bg-rose-500";
  };

  const getStatusText = (score: number) => {
    if (score >= 71) return "Healthy";
    if (score >= 41) return "Stable but weak";
    return "Critical";
  };

  // Show sidebar timeline only if in form view, step is info, and there is history
  const showHistoryTimeline = view === "form" && currentStep === "info";

  return (
    <>
      {isLoading && <LoadingOverlay businessName={formData.businessName} />}

      <div className="relative min-h-screen bg-slate-50 flex flex-col justify-between">
        {/* Decorative ambient gradients */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden no-print">
          <div className="absolute -left-40 -top-40 h-96 w-96 rounded-full bg-indigo-100/40 blur-3xl" />
          <div className="absolute -right-40 top-20 h-80 w-80 rounded-full bg-violet-100/40 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-teal-100/30 blur-3xl" />
        </div>

        {/* Global Navigation */}
        <header className="relative border-b border-slate-200/60 bg-white/70 backdrop-blur-md no-print">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-md shadow-indigo-200">
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-extrabold tracking-tight text-slate-900 leading-none">
                  Growth Diagnosis AI
                </p>
                <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
                  AI Business Intelligence & Diagnostic System
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {view === "results" && (
                <button
                  onClick={handleNewReport}
                  className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-800"
                >
                  ← New Diagnosis
                </button>
              )}
              
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[10px] font-bold text-slate-500 shadow-sm">
                <span className={`h-1.5 w-1.5 rounded-full ${cloudDbActive ? "bg-emerald-500" : "bg-blue-400 animate-pulse"}`} />
                {cloudDbActive ? "Cloud Database" : "Local Engine"}
              </span>

              {/* API Settings toggle */}
              <button
                type="button"
                onClick={() => setShowSettings(!showSettings)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-slate-500 hover:text-slate-900 transition ${
                  showSettings ? "bg-slate-100 border-slate-300" : "bg-white border-slate-200"
                }`}
                title="API Key Configuration"
              >
                <svg className="h-4 w-4 animate-spin-hover" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        {/* Global body main */}
        <main className="relative flex-1 mx-auto w-full max-w-5xl px-6 py-8 print:px-0 print:py-0 print:max-w-full">
          
          {/* Custom API settings banner */}
          {showSettings && (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm no-print animate-in duration-200">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  🔑 Developer API Key Settings
                </h4>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                >
                  Close
                </button>
              </div>
              <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                By default, this application queries the backend OpenAI client. If the backend API key is not configured, or if you prefer to use your own credentials, provide your OpenAI API key below. It is stored securely in your local browser storage.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  placeholder="sk-..."
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs transition focus:border-indigo-400 focus:outline-none"
                  value={customApiKey}
                  onChange={(e) => saveApiKey(e.target.value)}
                />
                {customApiKey && (
                  <button
                    onClick={() => saveApiKey("")}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Clear Key
                  </button>
                )}
              </div>
              {apiKeyError && (
                <p className="text-xs text-red-500 font-medium mt-2">
                  ⚠️ API Key Error: Please make sure your provided key is valid and active.
                </p>
              )}
            </div>
          )}

          {view === "form" ? (
            <div className="mx-auto max-w-5xl">
              <div className="mb-8 text-center no-print">
                <span className="mb-4 inline-block rounded-full bg-indigo-50 px-3.5 py-1 text-xs font-bold text-indigo-600 border border-indigo-100 shadow-sm">
                  🧠 AI Business Intelligence
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl leading-tight">
                  Growth Diagnosis AI
                </h1>
                <p className="mt-3 text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                  A professional diagnostic system that identifies WHY your business is not growing and generates a structured turnaround strategy.
                </p>
              </div>

              {/* Dynamic Layout: 2-Columns if history exists, otherwise Centered Form */}
              <div className={`grid gap-8 ${showHistoryTimeline && pastDiagnoses.length > 0 ? "lg:grid-cols-3" : "max-w-2xl mx-auto"}`}>
                
                {/* Main Form Frame */}
                <div className={`${showHistoryTimeline && pastDiagnoses.length > 0 ? "lg:col-span-2" : ""}`}>
                  <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 relative">
                    <div className="absolute right-0 top-0 w-24 h-24 bg-gradient-to-br from-indigo-100/50 to-transparent rounded-tr-3xl pointer-events-none" />
                    <BusinessForm
                      formData={formData}
                      onChange={setFormData}
                      onSubmit={handleSubmit}
                      onStepChange={setCurrentStep}
                      isLoading={isLoading}
                    />
                  </div>

                  {error && !apiKeyError && (
                    <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-xs font-medium text-red-700 animate-in">
                      {error}
                    </div>
                  )}
                </div>

                {/* Right Column: Historical Timeline */}
                {showHistoryTimeline && pastDiagnoses.length > 0 && (
                  <div className="space-y-6">
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                        <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                          <span>📋</span> Past Turnaround Diagnostics
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                          {pastDiagnoses.length}
                        </span>
                      </div>
                      <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                        {pastDiagnoses.map((record) => (
                          <div
                            key={record.id}
                            onClick={() => handleSelectPastReport(record)}
                            className="group relative cursor-pointer rounded-2xl border border-slate-100 bg-slate-50/50 p-4 transition-all duration-200 hover:border-indigo-200 hover:bg-indigo-50/10"
                          >
                            <div className="flex items-start justify-between">
                              <div className="pr-6">
                                <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-900 truncate max-w-[140px]">
                                  {record.businessName || "Unnamed SME"}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-semibold mt-0.5">
                                  {record.industry} · {formatTime(record.createdAt)}
                                </p>
                              </div>
                              {/* Score & Badge indicator */}
                              <div className="text-right flex items-center gap-1.5">
                                <span className={`h-2 w-2 rounded-full ${getDotColor(record.result.score)}`} />
                                <span className="text-xs font-extrabold text-slate-800">
                                  {record.result.score}
                                </span>
                              </div>
                            </div>

                            {/* Subtitle indicator */}
                            <div className="mt-2.5 flex items-center justify-between text-[9px] uppercase tracking-wider text-slate-400 font-bold border-t border-slate-100/60 pt-2">
                              <span>Status: {getStatusText(record.result.score)}</span>
                              <span className="opacity-0 group-hover:opacity-100 text-indigo-600 transition">Open Report →</span>
                            </div>

                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={(e) => handleDeletePastReport(record.id, e)}
                              className="absolute top-3 right-3 text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition p-1"
                              title="Delete diagnosis"
                            >
                              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

              </div>
            </div>
          ) : (
            result && (
              <div className="print-full-width">
                <ResultsDashboard
                  result={result}
                  formData={formData}
                  onRegenerate={handleRegenerate}
                  onNewReport={handleNewReport}
                  isRegenerating={isRegenerating}
                />
              </div>
            )
          )}

          {view === "results" && error && !apiKeyError && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-xs font-medium text-red-700 no-print">
              {error}
            </div>
          )}
        </main>

        <footer className="relative border-t border-slate-200/60 py-6 text-center text-[10px] font-semibold tracking-wider text-slate-400 uppercase no-print">
          Growth Diagnosis AI · Powered by OpenAI
        </footer>
      </div>
    </>
  );
}

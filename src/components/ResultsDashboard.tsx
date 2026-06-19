"use client";

import { useState } from "react";
import type { AnalysisResult, BusinessFormData } from "@/types/analysis";
import HealthScoreCard from "./HealthScoreCard";
import TypingText from "./TypingText";

interface ResultsDashboardProps {
  result: AnalysisResult;
  formData: BusinessFormData;
  onRegenerate: () => void;
  onNewReport: () => void;
  isRegenerating: boolean;
}

const IMPACT_ICONS: Record<string, string> = {
  Sales: "📈",
  Marketing: "📣",
  Retention: "🔁",
  Operations: "⚙️",
  Brand: "🛡️",
};

const IMPACT_COLORS: Record<string, { badge: string; text: string; bg: string; dot: string }> = {
  High: {
    badge: "border-red-200 bg-red-50 text-red-700",
    text: "text-slate-800",
    bg: "bg-red-50/20",
    dot: "bg-red-500",
  },
  Medium: {
    badge: "border-amber-200 bg-amber-50 text-amber-700",
    text: "text-slate-700",
    bg: "bg-amber-50/20",
    dot: "bg-amber-500",
  },
  Low: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700",
    text: "text-slate-600",
    bg: "bg-emerald-50/20",
    dot: "bg-emerald-500",
  },
};

export default function ResultsDashboard({
  result,
  formData,
  onRegenerate,
  onNewReport,
  isRegenerating,
}: ResultsDashboardProps) {
  // Checklist states for interactive quick fixes and growth plan
  const [completedFixes, setCompletedFixes] = useState<Record<number, boolean>>({});
  const [completed30Day, setCompleted30Day] = useState<Record<number, boolean>>({});

  const handlePrint = () => {
    window.print();
  };

  const toggleFix = (index: number) => {
    setCompletedFixes((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggle30Day = (index: number) => {
    setCompleted30Day((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  // Helper to parse impact area strings
  const parseImpactAreas = (areas: string[]) => {
    const defaultOrder = ["Sales", "Marketing", "Retention", "Operations", "Brand"];
    return defaultOrder.map((name) => {
      // Find matching item in AI results or provide fallback
      const foundStr = areas.find((a) => a.toLowerCase().startsWith(name.toLowerCase())) || `${name}: Medium Impact - Under review.`;
      
      const parts = foundStr.split(":");
      const titleName = parts[0]?.trim() || name;
      const rest = parts.slice(1).join(":").trim();
      
      let level: "High" | "Medium" | "Low" = "Medium";
      let details = rest;
      
      if (
        rest.toLowerCase().includes("high impact") || 
        rest.toLowerCase().includes("high severity") || 
        rest.toLowerCase().includes("critical")
      ) {
        level = "High";
      } else if (
        rest.toLowerCase().includes("low impact") || 
        rest.toLowerCase().includes("low severity") || 
        rest.toLowerCase().includes("minimal")
      ) {
        level = "Low";
      }

      // Strip level prefix from details if present to keep it clean
      const cleanedDetails = rest
        .replace(/^(high|medium|low)\s+impact\s*-\s*/i, "")
        .replace(/^(high|medium|low)\s+severity\s*-\s*/i, "")
        .replace(/^[-\s]+/, "");
      
      return {
        name: titleName,
        level,
        details: cleanedDetails,
        icon: IMPACT_ICONS[name] || "📊",
      };
    });
  };

  const parsedImpacts = parseImpactAreas(result.impact_areas);

  // Calculate quick fixes progress
  const totalFixes = result.quick_fixes.length;
  const completedFixesCount = Object.values(completedFixes).filter(Boolean).length;
  const fixesProgress = totalFixes > 0 ? Math.round((completedFixesCount / totalFixes) * 100) : 0;

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8 print:space-y-6 print:bg-white print:text-black">
      {/* Print Styles Overrides */}
      <style jsx global>{`
        @media print {
          body {
            background-color: #fff !important;
            color: #000 !important;
            font-size: 12px !important;
          }
          header, footer, .no-print, button {
            display: none !important;
          }
          .print-full-width {
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-card {
            border: 1px solid #e2e8f0 !important;
            box-shadow: none !important;
            background: #fff !important;
            page-break-inside: avoid;
            margin-bottom: 1.5rem !important;
          }
          .print-page-break {
            page-break-before: always;
          }
        }
      `}</style>

      {/* Top Header Card */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/60 pb-6 no-print">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
            BUSINESS INTELLIGENCE REPORT
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 mt-1">
            {formData.businessName || "Your SME"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {formData.industry} · {formData.businessSize} employees · Diagnosis History Saved
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onNewReport}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-98"
          >
            ← Back to Profile Setup
          </button>
          
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/50 px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50 active:scale-98"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export Report (PDF)
          </button>

          <button
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-100 transition hover:shadow-lg disabled:opacity-60 active:scale-98"
          >
            {isRegenerating ? "Regenerating..." : "Regenerate Plan"}
          </button>
        </div>
      </div>

      {/* Header layout for printing */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-black">
              AI BUSINESS DIAGNOSTIC & STRATEGY REPORT
            </h1>
            <p className="text-base text-slate-700 mt-1 font-semibold">
              Business Profile: {formData.businessName || "Unnamed SME"}
            </p>
            <p className="text-sm text-slate-600">
              Industry Segment: {formData.industry} | Team Size: {formData.businessSize} employees
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-900">GROWTH DIAGNOSIS AI</p>
            <p className="text-xs text-slate-500">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      {/* 1. Score & Summary */}
      <div className="print-card">
        <HealthScoreCard score={result.score} summary={result.primary_diagnosis} />
      </div>

      {/* Grid container for Primary diagnosis & Root Causes */}
      <div className="grid gap-6 lg:grid-cols-3 print:grid-cols-1">
        {/* 2. Primary Diagnosis */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm flex flex-col justify-between print-card lg:col-span-1">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Core Evaluation</h3>
            </div>
            <p className="text-sm leading-relaxed font-semibold text-indigo-900 bg-indigo-50/40 rounded-xl p-4 border border-indigo-100">
              {result.primary_diagnosis}
            </p>
          </div>
          <div className="mt-4 text-xs text-slate-400 font-medium">
            * This represents the primary bottleneck blockading active growth.
          </div>
        </div>

        {/* 3. Root Cause Analysis */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card lg:col-span-2">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900">Root Cause Analysis</h3>
          </div>
          <ul className="space-y-3.5">
            {result.root_causes.map((cause, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                  {i + 1}
                </span>
                <span className="leading-relaxed">{cause}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 4. Impact Areas */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.003 9.003 0 1020.945 13H11V3.055z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
            </svg>
          </div>
          <h3 className="text-base font-bold text-slate-900">Departmental Impact Review</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 print:grid-cols-2">
          {parsedImpacts.map((impact, i) => {
            const styles = IMPACT_COLORS[impact.level] || IMPACT_COLORS.Medium;
            return (
              <div
                key={i}
                className={`rounded-xl border border-slate-100 p-4 transition-all duration-200 hover:shadow-md ${styles.bg}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xl" role="img" aria-label={impact.name}>
                    {impact.icon}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${styles.badge}`}>
                    {impact.level}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                  {impact.name}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {impact.details}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Benchmarking & Future Simulation Grid */}
      <div className="grid gap-6 md:grid-cols-2 print:grid-cols-1">
        {/* Industry Benchmarking */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-slate-900">Industry Benchmarking Intelligence</h3>
          </div>
          <ul className="space-y-4">
            {result.industry_benchmark.map((bench, i) => (
              <li key={i} className="flex gap-3 rounded-xl border border-teal-50 bg-teal-50/10 p-3 text-sm text-slate-700">
                <span className="text-lg">📊</span>
                <span className="leading-relaxed">{bench}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Future Outcome Simulation */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card flex flex-col justify-between">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-base font-bold text-slate-900">Turnaround Outcome Projection</h3>
            </div>
            <div className="rounded-xl border border-dashed border-indigo-200 bg-indigo-50/10 p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <span>🔄 BEFORE / AFTER SIMULATION</span>
              </div>
              <TypingText
                text={result.future_outcome_simulation}
                className="text-sm leading-relaxed text-slate-700 font-medium"
              />
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium mt-4">
            * Simulates qualitative improvements in customer retention and revenue stability.
          </div>
        </div>
      </div>

      {/* 6. Quick Fixes (This Week) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card">
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Quick Fixes (Implement This Week)</h3>
              <p className="text-xs text-slate-500">Low-cost, high-leverage immediate wins</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 no-print">
            <span className="text-xs text-slate-500 font-semibold">
              Progress: {completedFixesCount}/{totalFixes} ({fixesProgress}%)
            </span>
            <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${fixesProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {result.quick_fixes.map((fix, i) => {
            const isCompleted = !!completedFixes[i];
            return (
              <div
                key={i}
                onClick={() => toggleFix(i)}
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-all no-print select-none ${
                  isCompleted
                    ? "border-emerald-200 bg-emerald-50/20 text-slate-500 line-through"
                    : "border-slate-100 bg-slate-50/40 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <div
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
                    isCompleted
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-300 bg-white hover:border-indigo-400"
                  }`}
                >
                  {isCompleted && (
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <span className="text-sm font-medium leading-relaxed">{fix}</span>
              </div>
            );
          })}
        </div>

        {/* Print-only version of checklist */}
        <div className="hidden print:block">
          <ul className="space-y-2">
            {result.quick_fixes.map((fix, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-black">
                <span className="border border-black w-4 h-4 rounded mt-1 shrink-0" />
                <span>{fix}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 7. 30-Day Growth Plan (Page Break for Printing) */}
      <div className="grid gap-6 lg:grid-cols-2 print:grid-cols-1 print-page-break">
        {/* 30-Day Roadmap */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">30-Day Recovery Roadmap</h3>
              <p className="text-xs text-slate-500">Weekly execution checkpoints</p>
            </div>
          </div>

          <div className="relative border-l border-indigo-100 ml-3.5 pl-6 space-y-6">
            {result.growth_plan_30_days.map((step, i) => {
              const isCompleted = !!completed30Day[i];
              return (
                <div key={i} className="relative group">
                  {/* Timeline Dot */}
                  <div
                    onClick={() => toggle30Day(i)}
                    className={`absolute -left-[31px] top-0.5 flex h-4 w-4 cursor-pointer items-center justify-center rounded-full border-2 transition-all no-print ${
                      isCompleted
                        ? "border-emerald-500 bg-emerald-500"
                        : "border-indigo-200 bg-white group-hover:border-indigo-400"
                    }`}
                  />
                  <div className="absolute -left-[27px] top-1.5 w-1.5 h-1.5 rounded-full bg-black hidden print:block" />

                  {/* Content */}
                  <div
                    onClick={() => toggle30Day(i)}
                    className={`cursor-pointer transition no-print ${
                      isCompleted ? "opacity-50 line-through" : ""
                    }`}
                  >
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-0.5">
                      Week {i + 1}
                    </span>
                    <p className="text-sm font-semibold text-slate-800">{step}</p>
                  </div>

                  <div className="hidden print:block">
                    <span className="font-bold text-black text-xs">Week {i + 1}: </span>
                    <span className="text-slate-800 text-sm">{step}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 8. 90-Day Strategy */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm print-card">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">90-Day Strategic Roadmap</h3>
              <p className="text-xs text-slate-500">Longer-term viability strategy</p>
            </div>
          </div>

          <div className="space-y-4">
            {result.growth_plan_90_days.map((step, i) => {
              const phases = ["Month 2 (Systemization)", "Month 3 (Scaling)", "Sustainability & Focus"];
              return (
                <div key={i} className="rounded-xl border border-slate-100 bg-slate-50/30 p-4">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-violet-600 mb-1">
                    {phases[i] || `Phase ${i + 1}`}
                  </span>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed">
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 9. AI Consultant Insight */}
      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-violet-50/50 p-6 shadow-sm print-card">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm text-white text-sm">
            👨‍💼
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Senior Consultant Insight</h3>
            <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Growth pilot turnaround practice</p>
          </div>
        </div>
        
        <div className="border-l-4 border-indigo-400 pl-4 py-1">
          <TypingText
            text={result.consultant_insight}
            className="text-sm leading-relaxed text-slate-700 font-medium italic print:not-italic"
          />
        </div>
      </div>
    </div>
  );
}

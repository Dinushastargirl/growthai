"use client";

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

function Card({
  title,
  icon,
  children,
  accent = "indigo",
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  accent?: "indigo" | "amber" | "emerald" | "violet" | "rose";
}) {
  const accents = {
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    rose: "bg-rose-50 text-rose-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:shadow-md">
      <div className="mb-4 flex items-center gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-lg ${accents[accent]}`}
        >
          {icon}
        </div>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function BulletList({ items, color = "indigo" }: { items: string[]; color?: string }) {
  const dotColors: Record<string, string> = {
    indigo: "bg-indigo-500",
    amber: "bg-amber-500",
    emerald: "bg-emerald-500",
    violet: "bg-violet-500",
    rose: "bg-rose-500",
  };

  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-600">
          <span
            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dotColors[color] ?? dotColors.indigo}`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

const PHASE_LABELS = [
  { key: "30_days" as const, label: "30 Days", color: "emerald" },
  { key: "60_days" as const, label: "60 Days", color: "violet" },
  { key: "90_days" as const, label: "90 Days", color: "indigo" },
];

export default function ResultsDashboard({
  result,
  formData,
  onRegenerate,
  onNewReport,
  isRegenerating,
}: ResultsDashboardProps) {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Health Report</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">
            {formData.businessName}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {formData.industry} · {formData.businessSize} employees ·{" "}
            {formData.digitalPresence} digital presence
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onNewReport}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            New Report
          </button>
          <button
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:shadow-md disabled:opacity-60"
          >
            {isRegenerating ? "Regenerating…" : "Regenerate Report"}
          </button>
        </div>
      </div>

      <HealthScoreCard score={result.score} summary={result.summary} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card
          title="Key Problem Areas"
          accent="rose"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        >
          <BulletList items={result.problems} color="rose" />
        </Card>

        <Card
          title="Root Cause Analysis"
          accent="amber"
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          }
        >
          <BulletList items={result.root_causes} color="amber" />
        </Card>
      </div>

      <Card
        title="Quick Wins — This Week"
        accent="emerald"
        icon={
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        }
      >
        <ol className="space-y-3">
          {result.quick_wins.map((win, i) => (
            <li
              key={i}
              className="flex gap-4 rounded-xl bg-emerald-50/60 px-4 py-3 text-sm text-slate-700"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                {i + 1}
              </span>
              {win}
            </li>
          ))}
        </ol>
      </Card>

      <Card
        title="Growth Plan — 30 to 90 Days"
        accent="violet"
        icon={
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {PHASE_LABELS.map(({ key, label, color }) => (
            <div
              key={key}
              className="rounded-xl border border-slate-100 bg-slate-50/50 p-4"
            >
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <BulletList items={result.growth_plan[key]} color={color} />
            </div>
          ))}
        </div>
      </Card>

      <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-violet-50 p-6 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600">
            <svg className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            AI Consultant Insight
          </h3>
        </div>
        <TypingText
          text={result.consultant_insight}
          className="text-sm leading-relaxed text-slate-700"
        />
      </div>
    </div>
  );
}

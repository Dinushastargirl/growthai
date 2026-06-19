"use client";

interface HealthScoreCardProps {
  score: number;
  summary: string;
}

function getScoreColor(score: number) {
  if (score >= 70) return { ring: "from-emerald-400 to-teal-500", text: "text-emerald-600", bg: "bg-emerald-50", label: "Healthy" };
  if (score >= 45) return { ring: "from-amber-400 to-orange-500", text: "text-amber-600", bg: "bg-amber-50", label: "Needs Attention" };
  return { ring: "from-red-400 to-rose-500", text: "text-red-600", bg: "bg-red-50", label: "Critical" };
}

export default function HealthScoreCard({ score, summary }: HealthScoreCardProps) {
  const colors = getScoreColor(score);
  const clampedScore = Math.min(100, Math.max(0, Math.round(score)));

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-8 shadow-sm">
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 opacity-60 blur-2xl" />

      <div className="relative flex flex-col items-center text-center sm:flex-row sm:items-start sm:gap-8 sm:text-left">
        <div className="relative mb-6 shrink-0 sm:mb-0">
          <div
            className={`flex h-36 w-36 items-center justify-center rounded-full bg-gradient-to-br ${colors.ring} p-1 shadow-lg`}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white">
              <span className={`text-5xl font-bold tracking-tight ${colors.text}`}>
                {clampedScore}
              </span>
              <span className="text-sm font-medium text-slate-400">/ 100</span>
            </div>
          </div>
        </div>

        <div className="flex-1">
          <div className="mb-2 flex items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-xl font-semibold text-slate-900">
              Business Health Score
            </h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors.bg} ${colors.text}`}
            >
              {colors.label}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-600">{summary}</p>
        </div>
      </div>
    </div>
  );
}

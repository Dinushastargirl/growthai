"use client";

interface LoadingOverlayProps {
  businessName: string;
}

const STEPS = [
  "Reviewing business profile…",
  "Identifying growth bottlenecks…",
  "Mapping quick wins…",
  "Building 90-day roadmap…",
];

export default function LoadingOverlay({ businessName }: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
      <div className="mx-4 w-full max-w-md rounded-2xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex justify-center">
          <div className="relative h-16 w-16">
            <div className="absolute inset-0 animate-ping rounded-full bg-indigo-400/30" />
            <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600">
              <svg
                className="h-8 w-8 animate-pulse text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
          </div>
        </div>

        <h3 className="text-center text-lg font-semibold text-slate-900">
          Analyzing business health…
        </h3>
        <p className="mt-2 text-center text-sm text-slate-500">
          Generating a tailored growth plan for{" "}
          <span className="font-medium text-indigo-600">{businessName}</span>
        </p>

        <ul className="mt-6 space-y-3">
          {STEPS.map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-3 text-sm text-slate-600"
              style={{ animationDelay: `${i * 0.5}s` }}
            >
              <span
                className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-indigo-500"
                style={{ animationDelay: `${i * 0.3}s` }}
              />
              {step}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

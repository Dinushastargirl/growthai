"use client";

import { useEffect, useState } from "react";

interface LoadingOverlayProps {
  businessName: string;
}

const STEPS = [
  { text: "Reviewing business identity and core drivers...", duration: 2500 },
  { text: "Analyzing revenue reality & product-market margins...", duration: 3000 },
  { text: "Evaluating customer retention friction points...", duration: 2500 },
  { text: "Mapping marketing spend efficacy vs referral loops...", duration: 3000 },
  { text: "Running competitive market simulation vectors...", duration: 2500 },
  { text: "Compiling 30-day recovery roadmap and 90-day strategy...", duration: 2000 },
];

export default function LoadingOverlay({ businessName }: LoadingOverlayProps) {
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);

  useEffect(() => {
    // Progress bar animation
    const totalTime = STEPS.reduce((acc, step) => acc + step.duration, 0);
    const intervalTime = 100;
    const increment = (intervalTime / totalTime) * 100;

    const progressTimer = setInterval(() => {
      setProgressPercent((prev) => {
        if (prev >= 98) {
          clearInterval(progressTimer);
          return 98;
        }
        return prev + increment;
      });
    }, intervalTime);

    // Step cycler
    let stepIdx = 0;
    const runStepCycle = () => {
      if (stepIdx < STEPS.length - 1) {
        setTimeout(() => {
          stepIdx += 1;
          setCurrentStepIdx(stepIdx);
          runStepCycle();
        }, STEPS[stepIdx].duration);
      }
    };
    runStepCycle();

    return () => {
      clearInterval(progressTimer);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md">
      <div className="mx-4 w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-8 shadow-2xl relative overflow-hidden">
        {/* Glow Details */}
        <div className="absolute -left-16 -top-16 h-32 w-32 rounded-full bg-indigo-500/20 blur-2xl" />
        <div className="absolute -right-16 bottom-0 h-32 w-32 rounded-full bg-violet-500/20 blur-2xl" />

        <div className="mb-8 flex justify-center">
          <div className="relative h-20 w-20">
            {/* Pulsing rings */}
            <div className="absolute inset-0 animate-ping rounded-full bg-indigo-500/20 duration-1000" />
            <div className="absolute -inset-2 animate-pulse rounded-full bg-violet-500/10" />
            <div className="relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/35">
              <svg
                className="h-10 w-10 text-white animate-spin duration-3000"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-center">
          <h3 className="text-xl font-bold tracking-tight text-white">
            Growth Diagnosis AI Analysis
          </h3>
          <p className="text-sm text-slate-400">
            Formulating professional turnaround plan for{" "}
            <span className="font-semibold text-indigo-400">{businessName || "your business"}</span>
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="mt-8 space-y-4">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-slate-500 font-semibold">
            <span>DIAGNOSTIC ENGINE ACTIVE</span>
            <span>{Math.round(progressPercent)}%</span>
          </div>
        </div>

        {/* Steps Log */}
        <div className="mt-8 rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <ul className="space-y-3">
            {STEPS.map((step, i) => {
              const isActive = i === currentStepIdx;
              const isPast = i < currentStepIdx;

              return (
                <li
                  key={i}
                  className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${
                    isActive ? "text-indigo-400 font-bold opacity-100" : isPast ? "text-emerald-500 opacity-60" : "text-slate-600 opacity-30"
                  }`}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
                    {isPast ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : isActive ? (
                      <span className="h-2 w-2 animate-ping rounded-full bg-indigo-400" />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-slate-700" />
                    )}
                  </span>
                  <span>{step.text}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

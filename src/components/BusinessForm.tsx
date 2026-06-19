"use client";

import { useEffect, useRef, useState } from "react";
import type { BusinessFormData } from "@/types/analysis";
import {
  BUSINESS_SIZES,
  CATEGORY_STYLES,
  INDUSTRIES,
  INTERVIEW_QUESTIONS,
  QuestionDefinition,
} from "@/lib/constants";

interface BusinessFormProps {
  formData: BusinessFormData;
  onChange: (data: BusinessFormData) => void;
  onSubmit: (answers: Record<string, string>) => void;
  onStepChange?: (step: "info" | number) => void;
  isLoading: boolean;
}

const INDUSTRY_ICONS: Record<string, string> = {
  Retail: "🛍️",
  Restaurant: "🍽️",
  Salon: "💇‍♀️",
  Tuition: "📚",
  "E-commerce": "💻",
  Manufacturing: "🏭",
  Other: "⚙️",
};

export default function BusinessForm({
  formData,
  onChange,
  onSubmit,
  onStepChange,
  isLoading,
}: BusinessFormProps) {
  // Step manager: 'info' for Step 1, or number index for the questions
  const [currentStep, setCurrentStep] = useState<"info" | number>("info");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentAnswer, setCurrentAnswer] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Notify parent on step change
  useEffect(() => {
    if (onStepChange) {
      onStepChange(currentStep);
    }
  }, [currentStep, onStepChange]);

  // Filter questions based on the selected industry
  const questions = INTERVIEW_QUESTIONS.filter(
    (q) => !q.industries || q.industries.includes(formData.industry)
  );

  // Auto-focus textarea when moving to a question step
  useEffect(() => {
    if (typeof currentStep === "number" && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentStep]);

  // Load answers from localStorage on mount (if any, so users don't lose progress on page refresh)
  useEffect(() => {
    try {
      const savedAnswers = localStorage.getItem("growth-diagnosis-temp-answers");
      if (savedAnswers) {
        setAnswers(JSON.parse(savedAnswers));
      }
    } catch (e) {
      console.error("Failed to load draft answers", e);
    }
  }, []);

  const saveAnswersDraft = (newAnswers: Record<string, string>) => {
    setAnswers(newAnswers);
    try {
      localStorage.setItem("growth-diagnosis-temp-answers", JSON.stringify(newAnswers));
    } catch (e) {
      console.error("Failed to save draft answers", e);
    }
  };

  const handleStartInterview = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep(0);
    const firstQ = questions[0];
    setCurrentAnswer(answers[firstQ.id] || "");
  };

  const handleNext = () => {
    if (typeof currentStep !== "number") return;

    const currentQuestion = questions[currentStep];
    const updatedAnswers = { ...answers, [currentQuestion.id]: currentAnswer };
    saveAnswersDraft(updatedAnswers);

    if (currentStep < questions.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      setCurrentAnswer(updatedAnswers[questions[nextIdx].id] || "");
    } else {
      // Complete! Submit answers to parent
      onSubmit(updatedAnswers);
    }
  };

  const handleBack = () => {
    if (typeof currentStep !== "number") return;

    const currentQuestion = questions[currentStep];
    const updatedAnswers = { ...answers, [currentQuestion.id]: currentAnswer };
    saveAnswersDraft(updatedAnswers);

    if (currentStep > 0) {
      const prevIdx = currentStep - 1;
      setCurrentStep(prevIdx);
      setCurrentAnswer(updatedAnswers[questions[prevIdx].id] || "");
    } else {
      setCurrentStep("info");
    }
  };

  const handleSkip = () => {
    if (typeof currentStep !== "number") return;
    
    const currentQuestion = questions[currentStep];
    const updatedAnswers = { ...answers, [currentQuestion.id]: "" }; // empty answer represents skip
    saveAnswersDraft(updatedAnswers);

    if (currentStep < questions.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      setCurrentAnswer(updatedAnswers[questions[nextIdx].id] || "");
    } else {
      onSubmit(updatedAnswers);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter key goes next, Shift+Enter inserts newline
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleNext();
    }
  };

  const handleChipClick = (suggestion: string) => {
    // Append or replace? If text is empty, replace. Otherwise append with a space.
    if (!currentAnswer.trim()) {
      setCurrentAnswer(suggestion);
    } else {
      setCurrentAnswer((prev) => `${prev.trim()} ${suggestion}`);
    }
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Step 1 UI: Basic Info Form
  if (currentStep === "info") {
    return (
      <form onSubmit={handleStartInterview} className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Business Name <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <div className="relative rounded-xl shadow-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="e.g. Sunrise Cafe, Golden Salon"
              className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              value={formData.businessName}
              onChange={(e) => onChange({ ...formData, businessName: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="mb-2.5 block text-sm font-semibold text-slate-700">
            Select Your Industry
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {INDUSTRIES.map((ind) => {
              const active = formData.industry === ind;
              return (
                <button
                  key={ind}
                  type="button"
                  onClick={() => onChange({ ...formData, industry: ind })}
                  className={`flex flex-col items-center justify-center rounded-2xl border p-4 text-center transition hover:border-indigo-300 hover:bg-slate-50 ${
                    active
                      ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-100 text-indigo-900"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  <span className="mb-2 text-2xl" role="img" aria-label={ind}>
                    {INDUSTRY_ICONS[ind] || "💼"}
                  </span>
                  <span className="text-xs font-semibold">{ind}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-2.5 block text-sm font-semibold text-slate-700">
            Business Size (Number of Employees)
          </label>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {BUSINESS_SIZES.map((size) => {
              const active = formData.businessSize === size.value;
              return (
                <button
                  key={size.value}
                  type="button"
                  onClick={() => onChange({ ...formData, businessSize: size.value })}
                  className={`flex flex-col items-center justify-center rounded-2xl border py-4 px-3 text-center transition hover:border-indigo-300 hover:bg-slate-50 ${
                    active
                      ? "border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-100 text-indigo-900"
                      : "border-slate-200 bg-white text-slate-600"
                  }`}
                >
                  <span className="text-sm font-bold">{size.value}</span>
                  <span className="mt-1 text-[10px] uppercase tracking-wider text-slate-400 font-medium">
                    Employees
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:shadow-xl hover:shadow-indigo-200 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            Start Diagnosis
            <svg className="h-4 w-4 transition group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </span>
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition group-hover:translate-x-full duration-700" />
        </button>
      </form>
    );
  }

  // Step 2 UI: Adaptive Multi-step Interview
  const q: QuestionDefinition = questions[currentStep];
  const progressPercent = Math.round(((currentStep + 1) / questions.length) * 100);
  const catStyle = CATEGORY_STYLES[q.category];

  return (
    <div className="space-y-6">
      {/* Progress & Category Header */}
      <div>
        <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border ${catStyle.bgClass} ${catStyle.colorClass} ${catStyle.borderClass}`}>
              <span className="text-[10px]">{catStyle.icon}</span>
              {catStyle.label}
            </span>
          </div>
          <span>
            Question {currentStep + 1} of {questions.length} ({progressPercent}%)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Question Block */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl leading-snug">
          {q.question}
        </h2>
        
        {/* Suggestion Chips */}
        {q.suggestions && q.suggestions.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-400">Suggestions (Click to add):</p>
            <div className="flex flex-wrap gap-2">
              {q.suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleChipClick(suggestion)}
                  className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-900 active:scale-95"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Textarea */}
        <div className="relative">
          <textarea
            ref={textareaRef}
            rows={5}
            placeholder={q.placeholder}
            className="w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 shadow-inner transition focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 resize-none leading-relaxed"
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="absolute bottom-3 right-4 text-[10px] text-slate-400 font-medium select-none pointer-events-none">
            {currentAnswer.length} chars · Press <kbd className="font-sans font-semibold text-slate-500 border border-slate-200 px-1 rounded bg-slate-50">Enter</kbd> to submit
          </div>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 active:scale-98"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSkip}
            className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-400 hover:text-slate-600 transition"
          >
            Skip question
          </button>
          
          <button
            type="button"
            onClick={handleNext}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 text-xs font-semibold shadow-md transition active:scale-98"
          >
            {currentStep === questions.length - 1 ? "Finish Diagnosis" : "Next Question"}
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

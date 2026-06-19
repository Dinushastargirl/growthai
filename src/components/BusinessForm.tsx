"use client";

import type { BusinessFormData } from "@/types/analysis";
import {
  BUSINESS_SIZES,
  DEFAULT_FORM,
  DIGITAL_PRESENCE,
  INDUSTRIES,
  REVENUE_RANGES,
} from "@/lib/constants";

interface BusinessFormProps {
  formData: BusinessFormData;
  onChange: (data: BusinessFormData) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

export default function BusinessForm({
  formData,
  onChange,
  onSubmit,
  isLoading,
}: BusinessFormProps) {
  const update = <K extends keyof BusinessFormData>(
    key: K,
    value: BusinessFormData[K],
  ) => {
    onChange({ ...formData, [key]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="businessName" className={labelClass}>
            Business name
          </label>
          <input
            id="businessName"
            type="text"
            required
            placeholder="e.g. Sunrise Café"
            className={inputClass}
            value={formData.businessName}
            onChange={(e) => update("businessName", e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="industry" className={labelClass}>
            Industry
          </label>
          <select
            id="industry"
            className={inputClass}
            value={formData.industry}
            onChange={(e) =>
              update("industry", e.target.value as BusinessFormData["industry"])
            }
          >
            {INDUSTRIES.map((ind) => (
              <option key={ind} value={ind}>
                {ind}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="businessSize" className={labelClass}>
            Business size
          </label>
          <select
            id="businessSize"
            className={inputClass}
            value={formData.businessSize}
            onChange={(e) =>
              update(
                "businessSize",
                e.target.value as BusinessFormData["businessSize"],
              )
            }
          >
            {BUSINESS_SIZES.map((size) => (
              <option key={size.value} value={size.value}>
                {size.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="monthlyRevenue" className={labelClass}>
            Monthly revenue <span className="text-slate-400">(optional)</span>
          </label>
          <select
            id="monthlyRevenue"
            className={inputClass}
            value={formData.monthlyRevenue}
            onChange={(e) =>
              update(
                "monthlyRevenue",
                e.target.value as BusinessFormData["monthlyRevenue"],
              )
            }
          >
            {REVENUE_RANGES.map((range) => (
              <option key={range.value || "none"} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="digitalPresence" className={labelClass}>
            Digital presence
          </label>
          <select
            id="digitalPresence"
            className={inputClass}
            value={formData.digitalPresence}
            onChange={(e) =>
              update(
                "digitalPresence",
                e.target.value as BusinessFormData["digitalPresence"],
              )
            }
          >
            {DIGITAL_PRESENCE.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="mainChallenge" className={labelClass}>
            Main challenge
          </label>
          <textarea
            id="mainChallenge"
            required
            rows={4}
            placeholder="What's the biggest obstacle holding your business back right now?"
            className={`${inputClass} resize-none`}
            value={formData.mainChallenge}
            onChange={(e) => update("mainChallenge", e.target.value)}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="group relative w-full overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:shadow-xl hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="relative z-10 flex items-center justify-center gap-2">
          {isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Analyzing business health…
            </>
          ) : (
            <>Generate Business Health Report</>
          )}
        </span>
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent transition group-hover:translate-x-full duration-700" />
      </button>
    </form>
  );
}

export { DEFAULT_FORM };

import type { BusinessSize, DigitalPresence, Industry, RevenueRange } from "@/types/analysis";

export const INDUSTRIES: Industry[] = [
  "Retail",
  "Restaurant",
  "Salon",
  "Tuition",
  "E-commerce",
  "Manufacturing",
  "Other",
];

export const BUSINESS_SIZES: { value: BusinessSize; label: string }[] = [
  { value: "1-5", label: "1–5 employees" },
  { value: "5-20", label: "5–20 employees" },
  { value: "20-50", label: "20–50 employees" },
  { value: "50+", label: "50+ employees" },
];

export const REVENUE_RANGES: { value: RevenueRange; label: string }[] = [
  { value: "", label: "Prefer not to say" },
  { value: "Under $5K", label: "Under $5K" },
  { value: "$5K–$20K", label: "$5K–$20K" },
  { value: "$20K–$50K", label: "$20K–$50K" },
  { value: "$50K–$100K", label: "$50K–$100K" },
  { value: "$100K+", label: "$100K+" },
];

export const DIGITAL_PRESENCE: DigitalPresence[] = [
  "None",
  "Basic",
  "Active",
  "Strong",
];

export const DEFAULT_FORM = {
  businessName: "",
  industry: "Retail" as Industry,
  businessSize: "1-5" as BusinessSize,
  monthlyRevenue: "" as RevenueRange,
  mainChallenge: "",
  digitalPresence: "Basic" as DigitalPresence,
};

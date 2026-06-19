export type Industry =
  | "Retail"
  | "Restaurant"
  | "Salon"
  | "Tuition"
  | "E-commerce"
  | "Manufacturing"
  | "Other";

export type BusinessSize = "1-5" | "5-20" | "20-50" | "50+";

export type DigitalPresence = "None" | "Basic" | "Active" | "Strong";

export type RevenueRange =
  | ""
  | "Under $5K"
  | "$5K–$20K"
  | "$20K–$50K"
  | "$50K–$100K"
  | "$100K+";

export interface BusinessFormData {
  businessName: string;
  industry: Industry;
  businessSize: BusinessSize;
  monthlyRevenue: RevenueRange;
  mainChallenge: string;
  digitalPresence: DigitalPresence;
}

export interface GrowthPlan {
  "30_days": string[];
  "60_days": string[];
  "90_days": string[];
}

export interface AnalysisResult {
  score: number;
  summary: string;
  problems: string[];
  root_causes: string[];
  quick_wins: string[];
  growth_plan: GrowthPlan;
  consultant_insight: string;
}

export interface StoredReport {
  formData: BusinessFormData;
  result: AnalysisResult;
  generatedAt: string;
}

export const STORAGE_KEY = "growthpilot-last-report";

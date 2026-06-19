export type Industry =
  | "Retail"
  | "Restaurant"
  | "Salon"
  | "Tuition"
  | "E-commerce"
  | "Manufacturing"
  | "Other";

export type BusinessSize = "1-5" | "5-20" | "20-50" | "50+";

export interface BusinessFormData {
  businessName: string; // Optional in prompt, can be empty string
  industry: Industry;
  businessSize: BusinessSize;
}

export interface AnalysisResult {
  score: number;
  primary_diagnosis: string;
  root_causes: string[];
  impact_areas: string[];
  quick_fixes: string[];
  growth_plan_30_days: string[];
  growth_plan_90_days: string[];
  consultant_insight: string;
  industry_benchmark: string[];
  future_outcome_simulation: string;
}

export interface StoredReport {
  formData: BusinessFormData;
  answers: Record<string, string>;
  result: AnalysisResult;
  generatedAt: string;
}

export const STORAGE_KEY = "growth-diagnosis-ai-report";


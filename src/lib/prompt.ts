import type { BusinessFormData } from "@/types/analysis";
import { INTERVIEW_QUESTIONS } from "./constants";

export function buildAnalysisPrompt(
  data: BusinessFormData,
  answers: Record<string, string>
): string {
  // Format the Q&A pairs for the prompt
  const qaDetails = INTERVIEW_QUESTIONS.map((q) => {
    // Only include if it applies to this industry
    if (q.industries && !q.industries.includes(data.industry)) {
      return null;
    }
    const answer = answers[q.id] || "Skipped / No response";
    return `Category: ${q.category}\nQuestion: ${q.question}\nAnswer: ${answer}`;
  })
    .filter(Boolean)
    .join("\n\n");

  return `You are a world-class senior business consultant specializing in SME (Small and Medium Enterprise) growth strategy and turnaround diagnostics. 
Analyze the following business profile and detailed interview diagnostic answers to provide a realistic, highly actionable recovery and growth report. 

This is an AI-driven structured business diagnostic system with persistent business profiles and benchmarking intelligence.

BUSINESS PROFILE:
- Business Name: ${data.businessName || "Unnamed SME"}
- Industry: ${data.industry}
- Team Size: ${data.businessSize} employees

DIAGNOSTIC INTERVIEW ANSWERS:
${qaDetails}

CRITICAL RULES:
1. Act like a seasoned business consultant who has worked with hundreds of SMEs. Avoid generic advice (e.g., "do social media marketing" or "improve quality"). Give concrete, specific, and low-cost growth strategies tailored to their industry (${data.industry}) and size (${data.businessSize} employees).
2. The "score" must reflect a realistic health evaluation. Most struggling or stagnant SMEs score between 40 and 70. Only give a very high score (80+) if the answers show excellent systems, high retention, and clear product market fit. Give a lower score (<40) if they are in critical decline or face massive bottlenecks.
3. "impact_areas" MUST contain exactly 5 strings, each starting with the area name and score/level (e.g., "Sales: High Impact - ...", "Marketing: ...", "Retention: ...", "Operations: ...", "Brand: ...") describing the state, severity of problems, and specific impact on that department.
4. "growth_plan_30_days" must contain 4 distinct elements, one for each week (e.g., "Week 1: ...", "Week 2: ...", "Week 3: ...", "Week 4: ...").
5. "growth_plan_90_days" must contain 3 distinct elements, one for each month/phase (e.g., "Month 2 (Weeks 5-8): ...", "Month 3 (Weeks 9-12): ...", "Sustainability: ...").
6. "industry_benchmark" MUST contain exactly 3 strings that provide simulated peer benchmarks for their specific industry (${data.industry}), comparing their current operational state to typical peer standards. (e.g., "Restaurants like yours typically rely on 60% repeat customers", "Your current retention is likely below industry average", "Most growing SMEs in this category focus on WhatsApp ordering systems"). Do not state that these are simulated; represent them as solid benchmarking data.
7. "future_outcome_simulation" MUST be a qualitative before/after simulation of what the business looks like once they fix these issues. Focus on:
   - Estimated qualitative improvement in revenue stability
   - Estimated qualitative improvement in customer retention
   - Expected overall business impact summary
   Keep it qualitative, realistic, and highly professional — DO NOT use fake precise percentages or numbers.
8. Return ONLY valid JSON matching the exact schema below. Do not include markdown formatting, code block fences, or any text before or after the JSON.

JSON SCHEMA:
{
  "score": number,
  "primary_diagnosis": "string (One clear, powerful sentence explaining the core growth bottleneck)",
  "root_causes": ["string (Detailed root cause 1)", "string (Detailed root cause 2)", "string (Detailed root cause 3)"],
  "impact_areas": ["string (Sales explanation)", "string (Marketing explanation)", "string (Retention explanation)", "string (Operations explanation)", "string (Brand explanation)"],
  "quick_fixes": ["string (Immediate fix 1)", "string (Immediate fix 2)", "string (Immediate fix 3)"],
  "growth_plan_30_days": ["string (Week 1 action)", "string (Week 2 action)", "string (Week 3 action)", "string (Week 4 action)"],
  "growth_plan_90_days": ["string (Month 2 action)", "string (Month 3 action)", "string (Sustainability action)"],
  "consultant_insight": "string (A paragraph written in a human-like, encouraging yet honest tone from a senior consultant)",
  "industry_benchmark": ["string (Benchmark comparison 1)", "string (Benchmark comparison 2)", "string (Benchmark comparison 3)"],
  "future_outcome_simulation": "string (A detailed paragraph summarizing the qualitative before/after outcome simulation of what happens if they fix these issues)"
}`;
}

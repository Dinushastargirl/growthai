import { NextResponse } from "next/server";
import OpenAI from "openai";
import { buildAnalysisPrompt } from "@/lib/prompt";
import type { AnalysisResult, BusinessFormData } from "@/types/analysis";

function getOpenAIClient(customApiKey?: string) {
  // Try custom API key if provided by user in header or request, otherwise fallback to server env
  const apiKey = customApiKey || process.env.OPENAI_API_KEY;
  return new OpenAI({ apiKey });
}

function validateRequest(body: unknown): body is { formData: BusinessFormData; answers: Record<string, string> } {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;

  const fd = b.formData;
  if (!fd || typeof fd !== "object") return false;
  const d = fd as Record<string, unknown>;

  const answers = b.answers;
  if (!answers || typeof answers !== "object") return false;

  return (
    typeof d.businessName === "string" &&
    typeof d.industry === "string" &&
    typeof d.businessSize === "string"
  );
}

function parseAnalysisResponse(content: string): AnalysisResult {
  const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
  const parsed = JSON.parse(cleaned) as AnalysisResult;

  if (
    typeof parsed.score !== "number" ||
    typeof parsed.primary_diagnosis !== "string" ||
    !Array.isArray(parsed.root_causes) ||
    !Array.isArray(parsed.impact_areas) ||
    !Array.isArray(parsed.quick_fixes) ||
    !Array.isArray(parsed.growth_plan_30_days) ||
    !Array.isArray(parsed.growth_plan_90_days) ||
    typeof parsed.consultant_insight !== "string" ||
    !Array.isArray(parsed.industry_benchmark) ||
    typeof parsed.future_outcome_simulation !== "string"
  ) {
    throw new Error("Invalid analysis structure from AI");
  }

  return parsed;
}

export async function POST(request: Request) {
  try {
    const customKey = request.headers.get("x-openai-api-key") || undefined;
    const body = await request.json();

    if (!validateRequest(body)) {
      return NextResponse.json(
        { error: "Invalid diagnostic data. Business basic details and answers are required." },
        { status: 400 },
      );
    }

    const { formData, answers } = body;

    // Check if we have an API key (either from request header or server env)
    const apiKey = customKey || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error: "API_KEY_MISSING",
          message: "OpenAI API key is not configured. Please supply an API key to run the diagnosis.",
        },
        { status: 401 }
      );
    }

    const openai = getOpenAIClient(apiKey);
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are Growth Diagnosis AI, a professional SME consulting diagnostic system. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: buildAnalysisPrompt(formData, answers),
        },
      ],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "No response received from AI" },
        { status: 502 },
      );
    }

    const result = parseAnalysisResponse(content);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Analysis error:", error);
    const message =
      error instanceof Error ? error.message : "Failed to analyze business";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

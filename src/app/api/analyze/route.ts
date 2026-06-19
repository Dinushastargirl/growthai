import { NextResponse } from "next/server";
import OpenAI from "openai";
import { buildAnalysisPrompt } from "@/lib/prompt";
import type { AnalysisResult, BusinessFormData } from "@/types/analysis";

function getOpenAIClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function validateFormData(data: unknown): data is BusinessFormData {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  return (
    typeof d.businessName === "string" &&
    d.businessName.trim().length > 0 &&
    typeof d.industry === "string" &&
    typeof d.businessSize === "string" &&
    typeof d.mainChallenge === "string" &&
    d.mainChallenge.trim().length > 0 &&
    typeof d.digitalPresence === "string"
  );
}

function parseAnalysisResponse(content: string): AnalysisResult {
  const cleaned = content.replace(/```json\n?|\n?```/g, "").trim();
  const parsed = JSON.parse(cleaned) as AnalysisResult;

  if (
    typeof parsed.score !== "number" ||
    typeof parsed.summary !== "string" ||
    !Array.isArray(parsed.problems) ||
    !Array.isArray(parsed.root_causes) ||
    !Array.isArray(parsed.quick_wins) ||
    !parsed.growth_plan ||
    typeof parsed.consultant_insight !== "string"
  ) {
    throw new Error("Invalid analysis structure from AI");
  }

  return parsed;
}

export async function POST(request: Request) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API key is not configured. Add OPENAI_API_KEY to .env.local" },
        { status: 500 },
      );
    }

    const body = await request.json();

    if (!validateFormData(body)) {
      return NextResponse.json(
        { error: "Invalid form data. Business name and main challenge are required." },
        { status: 400 },
      );
    }

    const openai = getOpenAIClient();
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are GrowthPilot AI, a senior SME business consultant. Always respond with valid JSON only.",
        },
        {
          role: "user",
          content: buildAnalysisPrompt(body),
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

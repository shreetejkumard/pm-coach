import { NextResponse } from "next/server";
import { getEvalStatus } from "@/lib/evalRag";

export async function GET() {
  const status = getEvalStatus();
  const hasServerKey = Boolean(
    process.env.GEMINI_API_KEY ||
      process.env.GROQ_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_API_KEY
  );
  return NextResponse.json({ ...status, hasServerKey });
}

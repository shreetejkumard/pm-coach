import { NextResponse } from "next/server";
import { getEvalStatus } from "@/lib/evalRag";

export async function GET() {
  const status = getEvalStatus();
  const hasServerKey = Boolean(process.env.GEMINI_API_KEY || process.env.OPENROUTER_API_KEY);
  return NextResponse.json({ ...status, hasServerKey });
}

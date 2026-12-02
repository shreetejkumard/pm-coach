import { NextResponse } from "next/server";
import { callAiJson } from "@/lib/aiClient";

export async function POST(request) {
  try {
    const body = await request.json();
    const { role, round, resume = "", jd = "", provider, apiKey, model } = body;

    const themeInstruction =
      round === "Any"
        ? "Choose any appropriate PM interview theme (e.g., Product Sense, Product Strategy, Product Estimates, Metrics & Execution, Root Cause Analysis, Behavioral & Leadership, or Company-Specific Culture) that best fits the JD and Resume."
        : `Interview Theme / Round: "${round}".`;

    const prompt = `You are a Principal Product Manager interviewing a candidate for "${role}".
${themeInstruction}
Candidate Resume: """${String(resume).slice(0, 12000)}"""
Target Job Description: """${String(jd).slice(0, 12000)}"""

Generate ONE sharp, realistic PM interview question directly from the JD and Resume.
- If the JD names a company, use that company's name in "company" and tailor the question to its domain/products/culture.
- If the JD does not name a company, choose a fitting real-world company (e.g., Google, Microsoft, Meta, Amazon, Paytm, Groww, Zerodha, Swiggy, Flipkart, Razorpay) and put it in "company".
Return ONLY valid JSON:
{
  "company": "Company Name",
  "round": "Chosen Theme Name",
  "question": "...",
  "rationale": "One sentence explaining what PM skill this tests."
}`;

    const result = await callAiJson(prompt, { provider, apiKey, model });
    return NextResponse.json(result);
  } catch (err) {
    const status = err.message === "NO_API_KEY" ? 401 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

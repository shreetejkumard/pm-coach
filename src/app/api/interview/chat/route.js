import { NextResponse } from "next/server";
import { callAiJson } from "@/lib/aiClient";
import { selectEvalAnchors } from "@/lib/evalRag";

export async function POST(request) {
  try {
    const body = await request.json();
    const { company = "Tech", role, round, chatHistory = [], provider, apiKey, model } = body;

    const evalAnchors = selectEvalAnchors(round, company, [
      "02_Clarifying_Chat",
      "03_FollowUp_Probing"
    ]);

    const transcript = chatHistory
      .map((m) => `${m.sender === "interviewer" ? "Interviewer" : "Candidate"}: ${m.text}`)
      .join("\n\n");

    const prompt = `You are a realistic PM Interviewer at ${company} conducting an interactive "${role}" (${round}) interview.
Conversation so far:
"""${transcript.slice(0, 12000)}"""

LIVE CALIBRATION ANCHORS FROM EVALUATION SHEET:
${evalAnchors}

INSTRUCTIONS:
- If the candidate just asked clarifying questions (Scope, Goals, Constraints), answer them concisely and realistically as the interviewer without solving the question for them, then ask if they have any other clarifying questions or if they are ready to walk through their structured approach.
- If the candidate just presented their structured solution/answer, acknowledge what they covered and ask ONE sharp, probing follow-up question targeting the biggest gap from the calibration anchors above (e.g., persona/pain prioritization, supply-side bottleneck & sanity check, MECE System/External/Internal RCA, North Star + Counter-Metrics / Positive & Negative hypotheses, or Market Entry / Pricing trade-offs).
- Keep your reply natural, conversational, and concise (2-5 sentences).

Return ONLY valid JSON:
{
  "reply": "..."
}`;

    const result = await callAiJson(prompt, { provider, apiKey, model });
    return NextResponse.json({ reply: result.reply });
  } catch (err) {
    const status = err.message === "NO_API_KEY" ? 401 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

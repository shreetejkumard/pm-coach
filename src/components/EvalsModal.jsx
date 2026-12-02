"use client";

import { X } from "lucide-react";

export default function EvalsModal({ open, evalStatus, flaggedLog, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-zinc-900">PM Rubric, Failure Modes &amp; Guardrails</h3>
          <button type="button" onClick={onClose} className="text-stone-500 hover:text-zinc-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs text-zinc-800">
          <div>
            <h4 className="mb-2 font-bold text-zinc-900">1. What &ldquo;Good&rdquo; vs. &ldquo;Bad&rdquo; AI Feedback Means</h4>
            <table className="w-full border-collapse border border-[#E4DFD5]">
              <thead>
                <tr className="bg-sand text-left">
                  <th className="border border-[#E4DFD5] p-2">Dimension</th>
                  <th className="border border-[#E4DFD5] p-2">Bad AI Output (Generic)</th>
                  <th className="border border-[#E4DFD5] p-2">Good AI Output (PM-Grade)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-[#E4DFD5] p-2 font-semibold">Specificity</td>
                  <td className="border border-[#E4DFD5] p-2">&ldquo;Great answer, very structured!&rdquo;</td>
                  <td className="border border-[#E4DFD5] p-2">
                    &ldquo;You defined 2 user segments, but didn&apos;t quantify the drop-off metric or trade-offs.&rdquo;
                  </td>
                </tr>
                <tr>
                  <td className="border border-[#E4DFD5] p-2 font-semibold">Evidence</td>
                  <td className="border border-[#E4DFD5] p-2">Gives 8/10 without citing the answer.</td>
                  <td className="border border-[#E4DFD5] p-2">
                    Quotes exact phrases from the candidate&apos;s answer for every score.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="mb-1.5 font-bold text-zinc-900">2. Guardrails Built Into This App</h4>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Minimum-Length Guardrail:</strong> Rejects answers under 15 words (120+ recommended, no max limit).
              </li>
              <li>
                <strong>Evidence-Grounding &amp; Math Consistency:</strong> Quotes user phrases and computes{" "}
                <code>overallScore</code> directly from the 5 verified dimensions server-side.
              </li>
              <li>
                <strong>API Error &amp; Transcript Protection:</strong> Supports Gemini, Groq, OpenAI, and Claude keys with structured JSON validation and preserves transcripts on errors.
              </li>
              <li>
                <strong>Human-in-the-Loop Flagging:</strong> Flagged evaluations are logged below for PM review.
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-1.5 font-bold text-zinc-900">3. Live Eval-Sheet Calibration (Server-Side Eval-RAG)</h4>
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-emeraldBrand">
              {evalStatus || "Checking EVALUATION_SHEET.csv..."}
            </p>
          </div>

          <div>
            <h4 className="mb-1.5 font-bold text-zinc-900">4. Flagged Failure Log (This Browser)</h4>
            <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#E4DFD5] bg-sand p-3 text-[11px]">
              {flaggedLog.length ? JSON.stringify(flaggedLog, null, 2) : "No feedback flagged yet."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

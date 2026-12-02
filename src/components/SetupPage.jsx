"use client";

import { useState } from "react";
import { FileUp, ArrowRight, Sparkles } from "lucide-react";

const ROLES = [
  "AI Product Manager",
  "Associate Product Manager (APM)",
  "PM Intern",
  "Product Manager (B2B / SaaS)",
  "Growth Product Manager",
  "Product Manager (B2C / Consumer)"
];

const THEMES = [
  { value: "Any", label: "Any (Any Product Theme)" },
  { value: "Product Sense", label: "Product Sense" },
  { value: "Product Strategy", label: "Product Strategy" },
  { value: "Product Estimates", label: "Product Estimates (Guesstimates)" },
  { value: "Metrics & Execution", label: "Metrics & Execution" },
  { value: "Root Cause Analysis (RCA)", label: "Root Cause Analysis (RCA)" },
  { value: "Behavioral & Leadership", label: "Behavioral & Leadership" },
  { value: "Company-Specific / Culture (e.g. Googleyness)", label: "Company-Specific / Culture" }
];

async function extractTextFromFile(file, setStatus) {
  setStatus(`Loading ${file.name}...`);
  if (file.name.toLowerCase().endsWith(".pdf")) {
    const pdfjsLib = window.pdfjsLib;
    if (!pdfjsLib) {
      setStatus("PDF parser unavailable. Please paste text instead.");
      return null;
    }
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    try {
      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      let text = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        text += content.items.map((item) => item.str).join(" ") + "\n";
      }
      setStatus(`Loaded PDF: ${file.name} (${pdf.numPages} page${pdf.numPages > 1 ? "s" : ""})`);
      return text.trim();
    } catch {
      setStatus("Could not parse PDF. Please paste text directly.");
      return null;
    }
  }
  const text = await file.text();
  setStatus(`Loaded file: ${file.name}`);
  return text;
}

export default function SetupPage({
  role,
  setRole,
  round,
  setRound,
  resume,
  setResume,
  jd,
  setJd,
  voiceMode,
  setVoiceMode,
  duration,
  setDuration,
  isPreparing,
  onLoadSample,
  onStartInterview
}) {
  const [resumeStatus, setResumeStatus] = useState("");
  const [jdStatus, setJdStatus] = useState("");

  const handleTimerChange = (val) => {
    const mins = Math.max(0, Math.min(180, Number(val) || 0));
    setDuration(mins);
  };

  return (
    <section className="rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-zinc-900">Interview Setup</h2>
          <p className="text-sm text-stone-500">
            Select your target PM role, round theme, resume, and job description.
          </p>
        </div>
        <span className="rounded-md border border-[#E4DFD5] bg-sand px-2.5 py-1 text-xs font-semibold text-stone-600">
          Step 1 of 2
        </span>
      </div>

      {/* Role & Theme */}
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-zinc-800">Target PM Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-zinc-800">Interview Theme / Round</label>
          <select
            value={round}
            onChange={(e) => setRound(e.target.value)}
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2.5 text-sm text-zinc-900 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15"
          >
            {THEMES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resume & JD (Unlimited Paste + PDF/TXT Upload) */}
      <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-zinc-800">
              Your Resume (Paste as many words as needed)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-terracotta hover:bg-orange-100">
              <FileUp className="h-3 w-3" />
              Upload PDF / TXT
              <input
                type="file"
                accept=".txt,.md,.pdf"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const txt = await extractTextFromFile(file, setResumeStatus);
                  if (txt !== null) setResume(txt);
                }}
              />
            </label>
          </div>
          <textarea
            rows={8}
            value={resume}
            onChange={(e) => setResume(e.target.value)}
            placeholder="Paste your full resume here, or click 'Upload PDF / TXT' above..."
            className="w-full rounded-lg border border-[#E4DFD5] bg-white p-3 text-sm text-zinc-900 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15"
          />
          {resumeStatus && <p className="mt-1 text-[11px] text-stone-500">{resumeStatus}</p>}
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-zinc-800">
              Target Job Description (Paste as many words as needed)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-terracotta hover:bg-orange-100">
              <FileUp className="h-3 w-3" />
              Upload PDF / TXT
              <input
                type="file"
                accept=".txt,.md,.pdf"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const txt = await extractTextFromFile(file, setJdStatus);
                  if (txt !== null) setJd(txt);
                }}
              />
            </label>
          </div>
          <textarea
            rows={8}
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            placeholder="Paste the full target PM job description here, or click 'Upload PDF / TXT' above..."
            className="w-full rounded-lg border border-[#E4DFD5] bg-white p-3 text-sm text-zinc-900 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15"
          />
          {jdStatus && <p className="mt-1 text-[11px] text-stone-500">{jdStatus}</p>}
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4DFD5] pt-4">
        <div className="flex flex-wrap items-center gap-5">
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-zinc-800">
            <input
              type="checkbox"
              checked={voiceMode}
              onChange={(e) => setVoiceMode(e.target.checked)}
              className="h-4 w-4 accent-terracotta"
            />
            <span>Enable Voice Mode</span>
          </label>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-zinc-800">Timer (mins):</span>
            <input
              type="range"
              min={0}
              max={90}
              step={5}
              value={Math.min(90, duration)}
              onChange={(e) => handleTimerChange(e.target.value)}
              className="w-28 cursor-pointer accent-terracotta"
            />
            <input
              type="number"
              min={0}
              max={180}
              step={1}
              value={duration}
              onChange={(e) => handleTimerChange(e.target.value)}
              className="w-16 rounded-md border border-[#E4DFD5] px-2 py-1 text-center text-xs font-semibold"
            />
            <span className="text-stone-500">{duration === 0 ? "No timer" : `${duration} min`}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isPreparing && (
            <span className="text-xs font-medium text-stone-500">
              Reading your Resume &amp; JD and preparing the interview...
            </span>
          )}
          <button
            type="button"
            onClick={onLoadSample}
            disabled={isPreparing}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-sand disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample Profile
          </button>
          <button
            type="button"
            onClick={onStartInterview}
            disabled={isPreparing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-terracotta-hover disabled:opacity-60"
          >
            {isPreparing ? "Preparing Interview..." : "Start Mock Interview"}
            {!isPreparing && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}

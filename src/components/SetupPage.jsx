"use client";

import { useState } from "react";
import {
  FileUp,
  ArrowRight,
  Sparkles,
  Briefcase,
  Layers,
  Clock,
  Mic,
  FileText,
  CheckCircle2
} from "lucide-react";

const ROLES = [
  "AI Product Manager",
  "Associate Product Manager (APM)",
  "PM Intern",
  "Product Manager (B2B / SaaS)",
  "Growth Product Manager",
  "Product Manager (B2C / Consumer)"
];

const THEMES = [
  { value: "Any", label: "Any Theme" },
  { value: "Product Sense", label: "Product Sense" },
  { value: "Product Strategy", label: "Product Strategy" },
  { value: "Product Estimates", label: "Product Estimates" },
  { value: "Metrics & Execution", label: "Metrics & Execution" },
  { value: "Root Cause Analysis (RCA)", label: "Root Cause Analysis" },
  { value: "Behavioral & Leadership", label: "Behavioral" },
  { value: "Company-Specific / Culture (e.g. Googleyness)", label: "Company Culture" }
];

function countWords(text) {
  const t = String(text || "").trim();
  return t ? t.split(/\s+/).length : 0;
}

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
  const [activeDocTab, setActiveDocTab] = useState("resume");
  const [resumeStatus, setResumeStatus] = useState("");
  const [jdStatus, setJdStatus] = useState("");

  const handleTimerChange = (val) => {
    const mins = Math.max(0, Math.min(180, Number(val) || 0));
    setDuration(mins);
  };

  const resumeWords = countWords(resume);
  const jdWords = countWords(jd);

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left Column: Interview Configuration (5 cols) */}
      <aside className="space-y-5 lg:col-span-5">
        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold tracking-tight text-zinc-900">1. Role &amp; Round</h2>
              <p className="text-xs text-stone-500">Pick who you are interviewing as.</p>
            </div>
            <span className="rounded-full border border-[#E4DFD5] bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
              Setup
            </span>
          </div>

          {/* Role Pill Grid */}
          <div className="mb-5">
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
              <Briefcase className="h-3.5 w-3.5 text-terracotta" />
              Target PM Role
            </label>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {ROLES.map((r) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                      selected
                        ? "border-terracotta bg-orange-50 text-terracotta shadow-sm"
                        : "border-[#E4DFD5] bg-cream/60 text-zinc-700 hover:border-stone-400"
                    }`}
                  >
                    <span className="truncate">{r}</span>
                    {selected && <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-terracotta" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Chips */}
          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-800">
              <Layers className="h-3.5 w-3.5 text-terracotta" />
              Interview Theme
            </label>
            <div className="flex flex-wrap gap-1.5">
              {THEMES.map((t) => {
                const selected = round === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setRound(t.value)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      selected
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-[#E4DFD5] bg-white text-stone-700 hover:border-stone-400"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Session Controls Card */}
        <div className="rounded-2xl border border-[#E4DFD5] bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-zinc-900">
            <Clock className="h-4 w-4 text-terracotta" />
            2. Session Controls
          </h3>

          {/* Manual Scrollable Timer */}
          <div className="mb-4 rounded-xl border border-[#E4DFD5] bg-cream p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-800">Manual Interview Timer</span>
              <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-terracotta border border-[#E4DFD5]">
                {duration === 0 ? "No timer" : `${duration} min`}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={Math.min(90, duration)}
                onChange={(e) => handleTimerChange(e.target.value)}
                className="w-full cursor-pointer accent-terracotta"
              />
              <input
                type="number"
                min={0}
                max={180}
                step={1}
                value={duration}
                onChange={(e) => handleTimerChange(e.target.value)}
                className="w-16 rounded-lg border border-[#E4DFD5] bg-white px-2 py-1 text-center text-xs font-bold"
              />
            </div>
          </div>

          {/* Voice Mode Card Toggle */}
          <button
            type="button"
            onClick={() => setVoiceMode(!voiceMode)}
            className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
              voiceMode
                ? "border-emeraldBrand bg-emerald-50"
                : "border-[#E4DFD5] bg-cream hover:border-stone-400"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`grid h-8 w-8 place-items-center rounded-lg ${
                  voiceMode ? "bg-emeraldBrand text-white" : "bg-white text-stone-600 border border-[#E4DFD5]"
                }`}
              >
                <Mic className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-zinc-900">Voice Mode</p>
                <p className="text-[11px] text-stone-500">Speak answers &amp; hear interviewer aloud</p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                voiceMode ? "bg-emeraldBrand text-white" : "bg-sand text-stone-600"
              }`}
            >
              {voiceMode ? "ON" : "OFF"}
            </span>
          </button>
        </div>
      </aside>

      {/* Right Column: Candidate Context Workspace (7 cols) */}
      <section className="flex flex-col justify-between rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm lg:col-span-7">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight text-zinc-900">
                3. Resume &amp; Target Job Description
              </h2>
              <p className="text-xs text-stone-500">
                Paste unlimited text or upload PDF/TXT. The AI reads both before starting.
              </p>
            </div>

            <button
              type="button"
              onClick={onLoadSample}
              disabled={isPreparing}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-sand px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-stone-400 disabled:opacity-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-terracotta" />
              Load Sample Profile
            </button>
          </div>

          {/* Document Switcher Tabs */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DFD5] pb-2">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setActiveDocTab("resume")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeDocTab === "resume"
                    ? "bg-zinc-900 text-white"
                    : "bg-sand text-stone-600 hover:text-zinc-900"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Your Resume
              </button>

              <button
                type="button"
                onClick={() => setActiveDocTab("jd")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeDocTab === "jd"
                    ? "bg-zinc-900 text-white"
                    : "bg-sand text-stone-600 hover:text-zinc-900"
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" />
                Target JD
              </button>
            </div>

            {/* Upload button for active tab */}
            <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-terracotta transition hover:bg-orange-100">
              <FileUp className="h-3.5 w-3.5" />
              Upload {activeDocTab === "resume" ? "Resume" : "JD"} (PDF / TXT)
              <input
                type="file"
                accept=".txt,.md,.pdf"
                hidden
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (activeDocTab === "resume") {
                    const txt = await extractTextFromFile(file, setResumeStatus);
                    if (txt !== null) setResume(txt);
                  } else {
                    const txt = await extractTextFromFile(file, setJdStatus);
                    if (txt !== null) setJd(txt);
                  }
                }}
              />
            </label>
          </div>

          {/* Active Textarea */}
          {activeDocTab === "resume" ? (
            <div>
              <textarea
                rows={13}
                value={resume}
                onChange={(e) => setResume(e.target.value)}
                placeholder="Paste your full resume here (no word limit), or upload a PDF/TXT above..."
                className="w-full rounded-xl border border-[#E4DFD5] bg-cream/50 p-4 text-sm leading-relaxed text-zinc-900 transition focus:border-terracotta focus:bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/15"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs font-medium text-stone-500">
                <span>{resumeStatus}</span>
                <span>{resumeWords} words</span>
              </div>
            </div>
          ) : (
            <div>
              <textarea
                rows={13}
                value={jd}
                onChange={(e) => setJd(e.target.value)}
                placeholder="Paste the full target PM job description here (no word limit), or upload a PDF/TXT above..."
                className="w-full rounded-xl border border-[#E4DFD5] bg-cream/50 p-4 text-sm leading-relaxed text-zinc-900 transition focus:border-terracotta focus:bg-white focus:outline-none focus:ring-2 focus:ring-terracotta/15"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs font-medium text-stone-500">
                <span>{jdStatus}</span>
                <span>{jdWords} words</span>
              </div>
            </div>
          )}
        </div>

        {/* Launch Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E4DFD5] pt-4">
          <div className="text-xs text-stone-500">
            Ready: <strong className="text-zinc-800">{role}</strong> •{" "}
            <strong className="text-zinc-800">{round}</strong>
          </div>

          <div className="flex items-center gap-3">
            {isPreparing && (
              <span className="inline-flex items-center gap-2 text-xs font-medium text-stone-500">
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#E4DFD5] border-t-terracotta" />
                Reading Resume &amp; JD...
              </span>
            )}
            <button
              type="button"
              onClick={onStartInterview}
              disabled={isPreparing}
              className="inline-flex items-center gap-2 rounded-xl bg-terracotta px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-terracotta-hover disabled:opacity-60"
            >
              {isPreparing ? "Preparing Interview..." : "Start Mock Interview"}
              {!isPreparing && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

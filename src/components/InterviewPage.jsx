"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Mic,
  Square,
  Volume2,
  Flag,
  Download,
  RotateCcw,
  Send,
  Clock,
  CheckCircle2,
  Circle
} from "lucide-react";

function countWords(text) {
  const trimmed = String(text || "").trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function InterviewPage({
  role,
  activeRound,
  company,
  chatHistory,
  voiceMode,
  remainingSeconds,
  timerEnabled,
  timerPaused,
  onTogglePause,
  onBackToSetup,
  onSendMessage,
  onFinishInterview,
  onNewQuestion,
  isBusy,
  busyLabel,
  evaluation,
  onFlagFeedback,
  flagMessage,
  onExportSession
}) {
  const [input, setInput] = useState("");
  const [warning, setWarning] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isBusy]);

  useEffect(() => {
    if (!voiceMode || !chatHistory.length) return;
    const last = chatHistory[chatHistory.length - 1];
    if (last.sender === "interviewer") {
      speakText(last.text);
    }
  }, [chatHistory, voiceMode]);

  useEffect(() => {
    if (voiceMode && evaluation) {
      speakText(`Your overall score is ${evaluation.overallScore} out of 10. ${evaluation.verdict}`);
    }
  }, [evaluation, voiceMode]);

  const words = countWords(input);
  const candidateMessages = chatHistory.filter((m) => m.sender === "candidate");
  const totalCandidateWords = countWords(candidateMessages.map((m) => m.text).join(" "));
  const hasClarified = candidateMessages.some((m) => /\?/.test(m.text));
  const hasStructuredAnswer = totalCandidateWords >= 80;
  const hasFollowUpDefense = candidateMessages.length >= 2 && hasStructuredAnswer;

  const speakText = (text) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.02;
    window.speechSynthesis.speak(utter);
  };

  const toggleMic = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Voice dictation requires Chrome or Edge. Please type your message.");
      return;
    }
    if (isListening && recRef.current) {
      recRef.current.stop();
      return;
    }
    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onstart = () => setIsListening(true);
    rec.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setInput((prev) => (prev + " " + transcript).trim());
    };
    rec.onend = () => setIsListening(false);
    recRef.current = rec;
    rec.start();
  };

  const handleSend = async () => {
    if (!input.trim()) {
      setWarning("Please type a clarifying question or response before sending.");
      return;
    }
    setWarning("");
    const msg = input.trim();
    setInput("");
    const ok = await onSendMessage(msg);
    if (!ok) {
      setInput(msg);
    }
  };

  const handleComplete = async () => {
    const draft = input.trim();
    const allCandidateText = [
      ...chatHistory.filter((m) => m.sender === "candidate").map((m) => m.text),
      draft
    ]
      .filter(Boolean)
      .join(" ");
    const totalWords = countWords(allCandidateText);

    if (totalWords < 15) {
      setWarning(
        `Minimum 15 words required across your responses before evaluation (currently ${totalWords} words). Share your structured answer in the chat first (120+ words recommended).`
      );
      return;
    }
    setWarning("");
    if (draft) setInput("");
    await onFinishInterview(draft);
  };

  return (
    <section className="rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-sm">
      {/* Top Interview Header */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.speechSynthesis) window.speechSynthesis.cancel();
              onBackToSetup();
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E4DFD5] bg-sand px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:border-stone-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Setup
          </button>
          <div>
            <h2 className="text-base font-bold text-zinc-900">Live Mock Interview</h2>
            <p className="text-xs text-stone-500">
              {role} • {activeRound}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {timerEnabled && (
            <>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${
                  remainingSeconds === 0
                    ? "border-red-300 bg-red-50 text-red-700"
                    : remainingSeconds <= 300
                    ? "border-amber-300 bg-amber-50 text-amber-800"
                    : "border-[#E4DFD5] bg-sand text-zinc-800"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {remainingSeconds > 0 ? formatTime(remainingSeconds) : "00:00 (Time's up)"}
              </span>
              {remainingSeconds > 0 && !evaluation && (
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="rounded-md px-2 py-1 text-xs font-semibold text-stone-600 hover:bg-sand"
                >
                  {timerPaused ? "Resume" : "Pause"}
                </button>
              )}
            </>
          )}
          <span className="rounded-md border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-semibold text-terracotta">
            Asked at {company}
          </span>
          <span className="rounded-md border border-[#E4DFD5] bg-sand px-2.5 py-1 text-xs font-semibold text-stone-600">
            {activeRound}
          </span>
        </div>
      </div>

      {/* Split Interview Room: Chat Workspace (8 cols) + Live Coach HUD (4 cols) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {/* Chat Thread */}
          <div className="mb-4 flex max-h-[460px] min-h-[340px] flex-col gap-3.5 overflow-y-auto rounded-xl border border-[#E4DFD5] bg-cream p-4">
            {chatHistory.map((m, idx) => {
              const isInterviewer = m.sender === "interviewer";
              return (
                <div
                  key={idx}
                  className={`flex max-w-[90%] items-start gap-2.5 ${
                    isInterviewer ? "self-start" : "self-end flex-row-reverse"
                  }`}
                >
                  <div
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-[10px] font-bold ${
                      isInterviewer
                        ? "bg-terracotta text-white"
                        : "border border-orange-300 bg-orange-100 text-terracotta"
                    }`}
                  >
                    {isInterviewer ? "PM" : "You"}
                  </div>
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isInterviewer
                        ? "border border-[#E4DFD5] bg-white text-zinc-900 shadow-sm"
                        : "border border-orange-200 bg-orange-50 text-zinc-900"
                    }`}
                  >
                    <span className="mb-1 block text-[11px] font-bold uppercase tracking-wide text-stone-500">
                      {isInterviewer ? `${company} Interviewer` : "You"}
                    </span>
                    {m.text}
                  </div>
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>

          {/* Busy Indicator */}
          {isBusy && (
            <div className="mb-3 flex items-center gap-2 px-2 text-xs text-stone-500">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#E4DFD5] border-t-terracotta" />
              <span>{busyLabel}</span>
            </div>
          )}

          {/* Composer */}
          {!evaluation && (
            <div className="rounded-xl border border-[#E4DFD5] bg-sand p-3.5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-stone-600">
                  Ask clarifying questions first, or walk through your structured approach when ready.
                </span>
                <div className="flex items-center gap-2">
                  {voiceMode && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          const last = [...chatHistory].reverse().find((m) => m.sender === "interviewer");
                          if (last) speakText(last.text);
                        }}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-stone-600 hover:bg-white"
                      >
                        <Volume2 className="h-3.5 w-3.5" /> Read Last
                      </button>
                      <button
                        type="button"
                        onClick={toggleMic}
                        className="inline-flex items-center gap-1 rounded-md border border-[#E4DFD5] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-800"
                      >
                        {isListening ? <Square className="h-3 w-3 text-red-600" /> : <Mic className="h-3.5 w-3.5" />}
                        {isListening ? "Stop" : "Speak"}
                      </button>
                    </>
                  )}
                  <span className="text-xs text-stone-500">
                    {words === 0
                      ? "0 words"
                      : words < 120
                      ? `${words} words (120+ recommended)`
                      : `${words} words (no max limit)`}
                  </span>
                </div>
              </div>

              <textarea
                rows={4}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (e.target.value.trim()) setWarning("");
                }}
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !isBusy) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Type your clarifying question or structured PM response... (Ctrl+Enter to send)"
                className="w-full rounded-lg border border-[#E4DFD5] bg-white p-3 text-sm text-zinc-900 transition focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/15"
              />

              {warning && (
                <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                  {warning}
                </div>
              )}

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleComplete}
                  className="rounded-lg border border-[#E4DFD5] bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:border-stone-400 disabled:opacity-50"
                >
                  Interview is Completed
                </button>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleSend}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover disabled:opacity-50"
                >
                  Send
                  <Send className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Live Interview Progress HUD (4 cols) */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-[#E4DFD5] bg-cream p-4">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-stone-500">
              Interview Stages
            </h3>
            <ul className="space-y-2.5 text-xs">
              {[
                { label: "1. Clarifying Questions (Scope / Goals)", done: hasClarified },
                { label: "2. Structured PM Solution (80+ words)", done: hasStructuredAnswer },
                { label: "3. Follow-Up Defense", done: hasFollowUpDefense },
                { label: "4. Rubric Feedback & Rewrite", done: Boolean(evaluation) }
              ].map((step) => (
                <li key={step.label} className="flex items-center gap-2">
                  {step.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emeraldBrand" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-stone-400" />
                  )}
                  <span className={step.done ? "font-semibold text-zinc-900" : "text-stone-600"}>
                    {step.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-[#E4DFD5] bg-cream p-4 text-xs">
            <h3 className="mb-2 font-bold uppercase tracking-wide text-stone-500">Session Stats</h3>
            <div className="space-y-1.5 text-stone-600">
              <div className="flex justify-between">
                <span>Your turns:</span>
                <strong className="text-zinc-900">{candidateMessages.length}</strong>
              </div>
              <div className="flex justify-between">
                <span>Total words shared:</span>
                <strong className="text-zinc-900">{totalCandidateWords} words</strong>
              </div>
              <div className="flex justify-between">
                <span>Recommended depth:</span>
                <strong className="text-zinc-900">120+ words</strong>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Evaluation Panel */}
      {evaluation && (
        <div className="mt-5 border-t border-[#E4DFD5] pt-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-zinc-900">PM Rubric Feedback</h3>
              <p className="text-sm text-stone-600">{evaluation.verdict}</p>
            </div>
            <div className="rounded-xl border border-[#E4DFD5] bg-sand px-4 py-2 text-2xl font-extrabold text-terracotta">
              {Number(evaluation.overallScore).toFixed(1)}
              <span className="ml-1 text-xs font-medium text-stone-500">/ 10</span>
            </div>
          </div>

          {/* 5-Dimension Rubric Cards with Color-Coded Progress Bars */}
          <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {evaluation.dimensions.map((d) => {
              const barColor =
                d.score >= 8
                  ? "bg-emeraldBrand"
                  : d.score >= 6
                  ? "bg-terracotta"
                  : "bg-red-500";
              return (
                <div key={d.name} className="rounded-xl border border-[#E4DFD5] bg-cream p-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-zinc-900">
                    <span>{d.name}</span>
                    <span>{d.score}/10</span>
                  </div>
                  <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E4DFD5]">
                    <div
                      className={`h-full rounded-full transition-all ${barColor}`}
                      style={{ width: `${d.score * 10}%` }}
                    />
                  </div>
                  <p className="text-[11px] leading-snug text-stone-600">{d.note}</p>
                </div>
              );
            })}
          </div>

          <div className="mb-3 rounded-xl border border-[#E4DFD5] bg-cream p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-700">
              What Worked Well (Evidence-Grounded)
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-800">
              {evaluation.strengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="mb-3 rounded-xl border border-[#E4DFD5] bg-cream p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-zinc-700">
              Gaps &amp; Red Flags
            </h4>
            <ul className="list-disc space-y-1 pl-5 text-sm text-zinc-800">
              {evaluation.gaps.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>

          <div className="mb-4 rounded-xl border border-emerald-200 border-l-4 border-l-emeraldBrand bg-emerald-50 p-4">
            <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-emeraldBrand">
              How Your Answer Can Be Given in a Better Way (Overall Perfect Answer)
            </h4>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-900">
              {evaluation.betterVersion}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onFlagFeedback}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-sand"
            >
              <Flag className="h-3.5 w-3.5" />
              Flag Inaccurate Feedback
            </button>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onExportSession}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-sand px-3 py-2 text-xs font-semibold text-zinc-800 hover:border-stone-400"
              >
                <Download className="h-3.5 w-3.5" />
                Export Chat &amp; Feedback
              </button>
              <button
                type="button"
                onClick={onNewQuestion}
                className="inline-flex items-center gap-1.5 rounded-lg bg-terracotta px-3.5 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                New Interview Question
              </button>
            </div>
          </div>

          {flagMessage && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emeraldBrand">
              {flagMessage}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

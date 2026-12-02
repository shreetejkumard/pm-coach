"use client";

import { KeyRound, ShieldCheck } from "lucide-react";

export default function Header({ hasKey, hasServerKey, provider, model, onOpenSettings, onOpenEvals }) {
  const isReady = hasKey || hasServerKey;
  const providerNames = {
    gemini: "Gemini",
    groq: "Groq",
    openai: "OpenAI",
    claude: "Claude"
  };
  const providerLabel = providerNames[provider] || "AI";

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E4DFD5] bg-white px-5 py-3.5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-terracotta text-sm font-extrabold text-white shadow-sm">
          PM
        </div>
        <div>
          <h1 className="text-base font-bold tracking-tight text-zinc-900">PM Coach</h1>
          <p className="text-xs text-stone-500">Product Management Mock Interviewer &amp; Rubric Evaluator</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <span
          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
            isReady
              ? "border-emerald-200 bg-emerald-50 text-emeraldBrand"
              : "border-amber-300 bg-amber-50 text-amber-800"
          }`}
        >
          {hasKey
            ? `Live AI (${providerLabel}: ${model})`
            : hasServerKey
            ? "Live AI (Server Key Ready)"
            : "API Key Required"}
        </span>

        <button
          type="button"
          onClick={onOpenSettings}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-sand px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-stone-400"
        >
          <KeyRound className="h-3.5 w-3.5" />
          API Key &amp; Settings
        </button>

        <button
          type="button"
          onClick={onOpenEvals}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4DFD5] bg-sand px-3 py-1.5 text-xs font-semibold text-zinc-800 transition hover:border-stone-400"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Rubric &amp; Guardrails
        </button>
      </div>
    </header>
  );
}

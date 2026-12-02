"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

function detectProviderFromKey(key) {
  const k = String(key || "").trim();
  if (k.startsWith("gsk_")) {
    return { provider: "groq", model: "llama-3.3-70b-versatile" };
  }
  if (k.startsWith("sk-ant-")) {
    return { provider: "claude", model: "claude-3-5-haiku-latest" };
  }
  if (k.startsWith("sk-")) {
    return { provider: "openai", model: "gpt-4o-mini" };
  }
  return { provider: "gemini", model: "gemini-2.5-flash" };
}

export default function SettingsModal({ open, apiKey, onClose, onSave, onClear }) {
  const [localKey, setLocalKey] = useState(apiKey);

  useEffect(() => {
    setLocalKey(apiKey);
  }, [apiKey, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-zinc-900/50 p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E4DFD5] bg-white p-6 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-base font-bold text-zinc-900">AI API Settings</h3>
          <button type="button" onClick={onClose} className="text-stone-500 hover:text-zinc-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mb-4 text-xs leading-relaxed text-stone-500">
          Paste your AI API key (Gemini, Groq, OpenAI, or Claude). Your key is stored only in your browser&apos;s{" "}
          <code>localStorage</code> (or in <code>.env.local</code> for local prep).
        </p>

        <div className="mb-5">
          <label className="mb-1 block text-xs font-semibold text-zinc-800">AI API Key</label>
          <input
            type="password"
            value={localKey}
            onChange={(e) => setLocalKey(e.target.value)}
            placeholder="Paste your AI API key..."
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-sm"
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={() => {
              onClear();
              onClose();
            }}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-sand"
          >
            Clear Key
          </button>
          <button
            type="button"
            onClick={() => {
              const trimmedKey = localKey.trim();
              const detected = detectProviderFromKey(trimmedKey);
              onSave({ provider: detected.provider, apiKey: trimmedKey, model: detected.model });
              onClose();
            }}
            className="rounded-lg bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
          >
            Save API Key
          </button>
        </div>
      </div>
    </div>
  );
}

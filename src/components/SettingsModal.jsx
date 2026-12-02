"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";

export default function SettingsModal({ open, provider, apiKey, model, onClose, onSave, onClear }) {
  const [localProvider, setLocalProvider] = useState(provider);
  const [localKey, setLocalKey] = useState(apiKey);
  const [localModel, setLocalModel] = useState(model);

  useEffect(() => {
    setLocalProvider(provider);
    setLocalKey(apiKey);
    setLocalModel(model);
  }, [provider, apiKey, model, open]);

  if (!open) return null;

  const handleProviderChange = (nextProvider) => {
    setLocalProvider(nextProvider);
    if (nextProvider === "openrouter" && !localModel.includes("openrouter")) {
      setLocalModel("openrouter/free");
    } else if (nextProvider === "gemini" && localModel.includes("openrouter")) {
      setLocalModel("gemini-2.5-flash");
    }
  };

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
          Paste your free{" "}
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-terracotta underline"
          >
            Google AI Studio
          </a>{" "}
          or OpenRouter API key. Stored only in your browser&apos;s <code>localStorage</code> (or in{" "}
          <code>.env.local</code> for local prep).
        </p>

        <div className="mb-3">
          <label className="mb-1 block text-xs font-semibold text-zinc-800">AI Provider</label>
          <select
            value={localProvider}
            onChange={(e) => handleProviderChange(e.target.value)}
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-sm"
          >
            <option value="gemini">Google Gemini (Google AI Studio)</option>
            <option value="openrouter">OpenRouter (1 Key → Multiple Free Models)</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="mb-1 block text-xs font-semibold text-zinc-800">API Key</label>
          <input
            type="password"
            value={localKey}
            onChange={(e) => setLocalKey(e.target.value)}
            placeholder="AIza... or sk-or-..."
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-sm"
          />
        </div>

        <div className="mb-5">
          <label className="mb-1 block text-xs font-semibold text-zinc-800">Model</label>
          <select
            value={localModel}
            onChange={(e) => setLocalModel(e.target.value)}
            className="w-full rounded-lg border border-[#E4DFD5] bg-white px-3 py-2 text-sm"
          >
            <option value="gemini-2.5-flash">Gemini: gemini-2.5-flash (Recommended)</option>
            <option value="gemini-2.0-flash">Gemini: gemini-2.0-flash</option>
            <option value="openrouter/free">OpenRouter: Auto-Route Free Models</option>
          </select>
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
              onSave({ provider: localProvider, apiKey: localKey.trim(), model: localModel });
              onClose();
            }}
            className="rounded-lg bg-terracotta px-4 py-2 text-xs font-semibold text-white hover:bg-terracotta-hover"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

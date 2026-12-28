"use client";

import { CheckCircle2, KeyRound, ServerCrash, ShieldCheck, Sparkles, X } from "lucide-react";
import type { ProviderHealthResponse } from "@/lib/types";

interface SetupModalProps {
  open: boolean;
  onClose: () => void;
  health: ProviderHealthResponse | null;
  onRefreshHealth: () => void;
}

export function SetupModal({ open, onClose, health, onRefreshHealth }: SetupModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-modal-title"
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-2xl dark:border-white/15 dark:bg-[#0b143b]">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetglow-500 text-white shadow-lg">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="setup-modal-title"
                className="font-display text-lg font-bold text-slate-900 dark:text-white"
              >
                API Provider Status & Secure Setup
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                All credentials live strictly in server environment variables (never exposed to browser).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup modal"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                {health?.translation.configured ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <ServerCrash className="h-4 w-4 text-amber-500" />
                )}
                Direct Translation Engine
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  health?.translation.configured
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {health?.translation.configured ? health.translation.label : "Action Needed"}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              Powers accurate multi-language translation & auto-detection across 35+ languages including Telugu, Hindi, Tamil, Kannada, and Malayalam.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                {health?.ai.configured ? (
                  <Sparkles className="h-4 w-4 text-violetglow-500" />
                ) : (
                  <Sparkles className="h-4 w-4 text-slate-400" />
                )}
                AI Smart Studio (Optional)
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  health?.ai.configured
                    ? "bg-violetglow-500/15 text-violetglow-600 dark:text-violetglow-400"
                    : "bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-300"
                }`}
              >
                {health?.ai.configured
                  ? `${health.ai.label} (${health.ai.model})`
                  : "Optional / Unconfigured"}
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              Powers Tone Adaptation, Grammar Improvement, Alternatives, Explanation, Simplification, Transliteration, and Vocabulary Learning.
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-brand-500/20 bg-brand-500/5 p-4 dark:border-brand-400/20 dark:bg-brand-500/10">
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-200">
            <ShieldCheck className="h-4 w-4" />
            Quick Configuration (.env.local)
          </div>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
{`# Primary Real Translation API (Google Cloud Translation v2)
GOOGLE_TRANSLATE_API_KEY=your_google_cloud_translate_key

# Optional AI Smart Studio (set any one)
OPENAI_API_KEY=your_openai_key
# GEMINI_API_KEY=your_gemini_key
# OPENROUTER_API_KEY=your_openrouter_key`}
          </pre>
          <p className="mt-2 text-[11px] text-slate-600 dark:text-slate-300">
            After saving <code className="font-mono font-semibold">.env.local</code> in the project root, restart the dev server and click Refresh Status.
          </p>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onRefreshHealth}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/15 dark:text-slate-200 dark:hover:bg-white/10"
          >
            Refresh Status
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-gradient-to-r from-brand-600 to-violetglow-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-opacity hover:opacity-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

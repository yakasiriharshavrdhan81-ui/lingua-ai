"use client";

import {
  BookOpen,
  Check,
  Copy,
  Lightbulb,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Volume2,
  Wand2,
} from "lucide-react";
import { useState } from "react";
import type { AiAssistResponse, ApiErrorPayload, ToneOption } from "@/lib/types";
import type { UseTextToSpeechReturn } from "./VoiceControls";

const TONE_OPTIONS: Array<{ value: ToneOption; label: string; desc: string }> = [
  { value: "professional", label: "Professional", desc: "Polished & workplace-ready" },
  { value: "casual", label: "Casual", desc: "Natural & conversational" },
  { value: "formal", label: "Formal", desc: "Official & diplomatic" },
  { value: "friendly", label: "Friendly", desc: "Warm & approachable" },
  { value: "academic", label: "Academic", desc: "Scholarly & precise" },
];

type SmartTab = "overview" | "grammar" | "explain" | "vocabulary";

interface AiSmartPanelProps {
  sourceText: string;
  targetLanguage: string;
  tone: ToneOption;
  onToneChange: (tone: ToneOption) => void;
  aiEnabled: boolean;
  onToggleAiEnabled: (enabled: boolean) => void;
  aiResult: AiAssistResponse | null;
  aiLoading: boolean;
  aiError: ApiErrorPayload | null;
  aiConfigured: boolean;
  onRunAiAssist: (overrideTone?: ToneOption) => void;
  onApplyCorrectedSource: (corrected: string) => void;
  onCopyText: (text: string, label?: string) => void;
  onOpenSetup: () => void;
  tts: UseTextToSpeechReturn;
}

export function AiSmartPanel({
  sourceText,
  targetLanguage,
  tone,
  onToneChange,
  aiEnabled,
  onToggleAiEnabled,
  aiResult,
  aiLoading,
  aiError,
  aiConfigured,
  onRunAiAssist,
  onApplyCorrectedSource,
  onCopyText,
  onOpenSetup,
  tts,
}: AiSmartPanelProps) {
  const [activeTab, setActiveTab] = useState<SmartTab>("overview");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string, label: string) => {
    onCopyText(text, label);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <section className="glass-card rounded-3xl p-5 shadow-glass transition-all dark:shadow-glass-dark sm:p-6">
      {/* Header distinguishing AI Intelligence from Direct Translation */}
      <div className="flex flex-col gap-4 border-b border-slate-200/70 pb-4 dark:border-white/10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violetglow-600 text-white shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                AI Smart Studio
              </h2>
              <span className="rounded-full bg-violetglow-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-violetglow-600 dark:text-violetglow-400">
                Optional AI Layer
              </span>
              {aiResult && (
                <span className="rounded-full bg-brand-500/10 px-2.5 py-0.5 font-mono text-[11px] text-brand-700 dark:text-brand-200">
                  {aiResult.provider} · {aiResult.latencyMs}ms
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Clearly separated from direct machine translation: tone adaptation, grammar correction, context explanation, simplification, transliteration, and vocabulary.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
            <input
              type="checkbox"
              checked={aiEnabled}
              onChange={(e) => onToggleAiEnabled(e.target.checked)}
              className="h-3.5 w-3.5 rounded accent-violetglow-600"
            />
            Auto-run with Translate
          </label>

          <button
            type="button"
            disabled={aiLoading || !sourceText.trim()}
            onClick={() => onRunAiAssist()}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-violetglow-600 px-4 py-2 text-xs font-semibold text-white shadow-md transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {aiLoading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Wand2 className="h-3.5 w-3.5" />
                {aiResult ? "Refresh AI Insights" : "Generate AI Insights"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tone Selector */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
          Target Tone:
        </span>
        {TONE_OPTIONS.map((item) => {
          const active = tone === item.value;
          return (
            <button
              key={item.value}
              type="button"
              title={item.desc}
              onClick={() => {
                onToneChange(item.value);
                if (sourceText.trim() && (aiResult || aiEnabled)) {
                  onRunAiAssist(item.value);
                }
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? "bg-gradient-to-r from-brand-600 to-violetglow-600 text-white shadow-sm"
                  : "border border-slate-200/80 bg-white/75 text-slate-600 hover:border-brand-400/60 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Unconfigured or Error notice */}
      {!aiConfigured && !aiResult && !aiError && (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-brand-500/20 bg-brand-500/5 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-brand-400/20 dark:bg-brand-500/10">
          <div className="text-xs text-slate-700 dark:text-slate-200">
            <span className="font-semibold">AI Smart Studio is optional.</span> Add an{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
              OPENAI_API_KEY
            </code>
            ,{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
              GEMINI_API_KEY
            </code>
            , or{" "}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 font-mono text-[11px] dark:bg-white/10">
              OPENROUTER_API_KEY
            </code>{" "}
            in <code className="font-mono">.env.local</code> to activate tone rewriting, grammar fix, explanation, transliteration, and vocabulary cards.
          </div>
          <button
            type="button"
            onClick={onOpenSetup}
            className="shrink-0 rounded-xl border border-brand-500/40 bg-white px-3 py-1.5 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-50 dark:bg-white/10 dark:text-brand-200 dark:hover:bg-white/15"
          >
            View Setup Guide
          </button>
        </div>
      )}

      {aiError && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 p-4 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="flex-1">
            <div className="font-semibold">{aiError.message}</div>
            {aiError.setupHint && <div className="mt-1 opacity-90">{aiError.setupHint}</div>}
          </div>
          <button
            type="button"
            onClick={onOpenSetup}
            className="shrink-0 rounded-lg bg-amber-900/10 px-2.5 py-1 font-semibold hover:bg-amber-900/20 dark:bg-white/10"
          >
            Setup
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {aiLoading && (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="loading-shimmer h-28 animate-shimmer rounded-2xl border border-slate-200/60 dark:border-white/10" />
          <div className="loading-shimmer h-28 animate-shimmer rounded-2xl border border-slate-200/60 dark:border-white/10" />
        </div>
      )}

      {/* Results Tabs */}
      {aiResult && !aiLoading && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap gap-1.5 rounded-2xl bg-slate-100/80 p-1.5 dark:bg-white/5">
            {(
              [
                { id: "overview", label: "Smart Translation & Alternatives" },
                { id: "grammar", label: "Grammar & Simplification" },
                { id: "explain", label: "Explain & Transliteration" },
                { id: "vocabulary", label: `Vocabulary (${aiResult.vocabulary.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? "bg-white text-brand-700 shadow-sm dark:bg-brand-500/25 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-violetglow-500/25 bg-gradient-to-br from-brand-500/5 via-white/70 to-violetglow-500/10 p-4 dark:border-violetglow-400/25 dark:from-blue-500/10 dark:via-[#070b18]/80 dark:to-violetglow-600/15">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violetglow-700 dark:text-violetglow-400">
                    <Sparkles className="h-3.5 w-3.5" />
                    Smart Context Translation ({aiResult.tone})
                  </span>
                  <div className="flex items-center gap-1">
                    {tts.supported && (
                      <button
                        type="button"
                        onClick={() =>
                          tts.speak(aiResult.smartTranslation, targetLanguage, "smart-main")
                        }
                        title="Listen to smart translation"
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-white/80 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-white/10"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(aiResult.smartTranslation, "smart", "Smart translation")
                      }
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-white/80 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-white/10"
                      title="Copy smart translation"
                    >
                      {copiedKey === "smart" ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="whitespace-pre-wrap text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                  {aiResult.smartTranslation}
                </p>
                {aiResult.transliteration?.targetTransliteration && (
                  <p className="mt-2.5 rounded-xl bg-white/70 px-3 py-2 font-mono text-xs text-slate-600 dark:bg-black/20 dark:text-slate-300">
                    Pronunciation: {aiResult.transliteration.targetTransliteration}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Alternative Phrasings
                </div>
                {aiResult.alternatives.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No alternative variations returned for this input.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {aiResult.alternatives.map((alt, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/10 dark:bg-[#070c1a]/85"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {alt.text}
                          </p>
                          <div className="flex shrink-0 items-center gap-1">
                            {tts.supported && (
                              <button
                                type="button"
                                onClick={() => tts.speak(alt.text, targetLanguage, `alt-${idx}`)}
                                className="rounded-md p-1 text-slate-400 hover:text-brand-500"
                                title="Listen"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleCopy(alt.text, `alt-${idx}`, "Alternative")}
                              className="rounded-md p-1 text-slate-400 hover:text-brand-500"
                              title="Copy"
                            >
                              {copiedKey === `alt-${idx}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                          </div>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {alt.nuance}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "grammar" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Grammar Improvement
                  </span>
                  {aiResult.grammarCorrection?.hasChanges ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                      Improvements Suggested
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      Looks Grammatically Clean
                    </span>
                  )}
                </div>
                <p className="rounded-xl bg-slate-50/90 p-3 text-sm text-slate-900 dark:bg-[#070c1a]/85 dark:text-white">
                  {aiResult.grammarCorrection?.correctedSource || sourceText}
                </p>
                {aiResult.grammarCorrection?.notes && aiResult.grammarCorrection.notes.length > 0 && (
                  <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                    {aiResult.grammarCorrection.notes.map((note, idx) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                )}
                {aiResult.grammarCorrection?.hasChanges && (
                  <button
                    type="button"
                    onClick={() =>
                      onApplyCorrectedSource(aiResult.grammarCorrection!.correctedSource)
                    }
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-brand-500/30 bg-brand-500/10 px-3 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-500/20 dark:text-brand-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replace Source & Re-translate
                  </button>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Text Simplification
                </div>
                {aiResult.simplification ? (
                  <div className="space-y-3">
                    <div className="rounded-xl bg-slate-50/90 p-3 dark:bg-[#070c1a]/85">
                      <div className="mb-1 text-[11px] font-semibold text-slate-400">
                        Simplified Source
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-100">
                        {aiResult.simplification.simplifiedSource}
                      </p>
                    </div>
                    <div className="rounded-xl bg-brand-500/5 p-3 dark:bg-brand-500/10">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-brand-600 dark:text-brand-300">
                          Simplified Translation
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopy(
                              aiResult.simplification!.simplifiedTranslation,
                              "simp",
                              "Simplified translation"
                            )
                          }
                          className="text-slate-400 hover:text-brand-500"
                        >
                          {copiedKey === "simp" ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">
                        {aiResult.simplification.simplifiedTranslation}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No simplification available.</p>
                )}
              </div>
            </div>
          )}

          {activeTab === "explain" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                  Meaning & Nuance Explanation
                </div>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                  {aiResult.explanation?.summary || "No explanation provided."}
                </p>
                {aiResult.explanation?.grammarBreakdown &&
                  aiResult.explanation.grammarBreakdown.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Structure Breakdown
                      </div>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {aiResult.explanation.grammarBreakdown.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                {aiResult.explanation?.culturalNotes &&
                  aiResult.explanation.culturalNotes.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Cultural Context
                      </div>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                        {aiResult.explanation.culturalNotes.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/5">
                <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Transliteration (English Phonetics)
                </div>
                <div className="space-y-3">
                  <div className="rounded-xl bg-slate-50/90 p-3 dark:bg-[#070c1a]/85">
                    <div className="mb-1 text-[11px] font-semibold text-slate-400">
                      Source Pronunciation
                    </div>
                    <p className="font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {aiResult.transliteration?.sourceTransliteration || "Same as source script"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-brand-500/5 p-3 dark:bg-brand-500/10">
                    <div className="mb-1 text-[11px] font-semibold text-brand-600 dark:text-brand-300">
                      Target Pronunciation
                    </div>
                    <p className="font-mono text-xs leading-relaxed text-slate-900 dark:text-white">
                      {aiResult.transliteration?.targetTransliteration || "Not available"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "vocabulary" && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {aiResult.vocabulary.length === 0 ? (
                <div className="col-span-full py-6 text-center text-xs text-slate-500">
                  No key vocabulary items extracted for this text.
                </div>
              ) : (
                aiResult.vocabulary.map((vocab, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-4 dark:border-white/10 dark:bg-white/5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-3.5 w-3.5 text-brand-500" />
                            <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                              {vocab.word}
                            </span>
                          </div>
                          {vocab.transliteration && (
                            <div className="mt-0.5 font-mono text-[11px] text-brand-600 dark:text-brand-300">
                              /{vocab.transliteration}/
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600 dark:bg-white/10 dark:text-slate-300">
                            {vocab.partOfSpeech}
                          </span>
                          {tts.supported && (
                            <button
                              type="button"
                              onClick={() => tts.speak(vocab.word, targetLanguage, `vocab-${idx}`)}
                              className="rounded-lg p-1 text-slate-400 hover:text-brand-500"
                              title="Pronounce word"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="mt-2 text-xs font-medium text-slate-700 dark:text-slate-200">
                        {vocab.meaning}
                      </p>
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50/90 p-2.5 text-[11px] dark:bg-[#070c1a]/85">
                      <div className="font-medium text-slate-800 dark:text-slate-100">
                        {vocab.exampleTranslation}
                      </div>
                      <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                        {vocab.exampleSource}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

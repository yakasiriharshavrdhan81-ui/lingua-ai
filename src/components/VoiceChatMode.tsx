"use client";

import {
  ArrowLeftRight,
  Copy,
  Loader2,
  Mic,
  MicOff,
  PhoneCall,
  Send,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useState } from "react";
import { AUTO_DETECT_CODE, getLanguageDisplayName } from "@/lib/languages";
import type { ApiErrorPayload, DirectTranslationResponse, VoiceChatTurn } from "@/lib/types";
import { LanguageSelector } from "./LanguageSelector";
import { useSpeechToText, type UseTextToSpeechReturn } from "./VoiceControls";

interface VoiceChatModeProps {
  sourceLanguage: string;
  targetLanguage: string;
  onSourceLanguageChange: (code: string) => void;
  onTargetLanguageChange: (code: string) => void;
  onSwapLanguages: () => void;
  tts: UseTextToSpeechReturn;
  onNotify: (type: "success" | "error", msg: string) => void;
}

export function VoiceChatMode({
  sourceLanguage,
  targetLanguage,
  onSourceLanguageChange,
  onTargetLanguageChange,
  onSwapLanguages,
  tts,
  onNotify,
}: VoiceChatModeProps) {
  const [turns, setTurns] = useState<VoiceChatTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);

  const stt = useSpeechToText(sourceLanguage);

  const sendMessage = async (textToSend: string, viaVoice: boolean) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: trimmed,
          sourceLanguage,
          targetLanguage,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        const err = payload as ApiErrorPayload;
        onNotify("error", err.message || "Voice translation failed.");
        return;
      }

      const data = payload as DirectTranslationResponse;
      const turn: VoiceChatTurn = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: "translated",
        originalText: trimmed,
        translatedText: data.translatedText,
        sourceLanguage: data.detectedSourceLanguage || sourceLanguage,
        targetLanguage: data.targetLanguage,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        viaVoice,
      };

      setTurns((prev) => [...prev, turn]);
      if (!viaVoice) setDraft("");

      if (autoSpeak && tts.supported) {
        tts.speak(data.translatedText, targetLanguage, turn.id);
      }
    } catch {
      onNotify("error", "Network error while translating voice message.");
    } finally {
      setSending(false);
    }
  };

  const handleToggleMic = async () => {
    if (stt.isListening) {
      stt.stopListening();
      return;
    }
    await stt.startListening((spokenChunk) => {
      void sendMessage(spokenChunk, true);
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Glowing AI Voice Orb Stage */}
      <div className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-b from-[#081026] via-[#050814] to-[#03050c] p-6 text-white shadow-2xl lg:col-span-5">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-brand-500/30 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-sky-200">
            <PhoneCall className="h-3.5 w-3.5" />
            Live Voice & Chat Translator
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-white">
            {stt.isListening ? "Speak Now, I'm Listening..." : "Tap Orb to Speak"}
          </h2>
          <p className="mt-1 max-w-xs text-xs text-slate-300">
            Real-time speech capture with instant translation and natural voice playback.
          </p>

          {/* Animated Orb */}
          <button
            type="button"
            onClick={handleToggleMic}
            aria-label={stt.isListening ? "Stop listening" : "Start voice translation"}
            className={`group relative my-8 flex h-40 w-40 items-center justify-center rounded-full orb-gradient shadow-orb transition-transform duration-300 hover:scale-105 ${
              stt.isListening ? "animate-orb-pulse ring-4 ring-sky-400/50" : ""
            }`}
          >
            <span className="absolute inset-2 rounded-full border border-white/25" />
            {stt.isListening ? (
              <MicOff className="h-12 w-12 text-white drop-shadow" />
            ) : (
              <Mic className="h-12 w-12 text-white drop-shadow transition-transform group-hover:scale-110" />
            )}
          </button>

          {stt.interimTranscript && (
            <div className="mb-4 w-full rounded-2xl border border-sky-400/30 bg-white/10 px-4 py-2.5 text-xs text-sky-100 backdrop-blur-md">
              “{stt.interimTranscript}”
            </div>
          )}

          {stt.error && (
            <div className="mb-4 w-full rounded-2xl border border-rose-400/40 bg-rose-500/20 px-4 py-2.5 text-xs text-rose-100">
              {stt.error}
            </div>
          )}

          {/* Language Pair Pill */}
          <div className="mt-2 w-full rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <LanguageSelector
                value={sourceLanguage}
                onChange={onSourceLanguageChange}
                allowAutoDetect
              />
              <button
                type="button"
                onClick={onSwapLanguages}
                disabled={sourceLanguage === AUTO_DETECT_CODE}
                title="Swap languages"
                className="mx-auto inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white shadow-md transition-transform hover:scale-105 disabled:opacity-40"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
              <LanguageSelector
                value={targetLanguage}
                onChange={onTargetLanguageChange}
              />
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-xs">
              <button
                type="button"
                onClick={() => setAutoSpeak((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-sky-100 hover:bg-white/15"
              >
                {autoSpeak ? (
                  <>
                    <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                    Auto-speak translations: ON
                  </>
                ) : (
                  <>
                    <VolumeX className="h-3.5 w-3.5 text-slate-300" />
                    Auto-speak translations: OFF
                  </>
                )}
              </button>

              {turns.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTurns([])}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Bilingual Voice & Chat Thread */}
      <div className="glass-card flex h-[540px] flex-col justify-between rounded-3xl p-5 shadow-glass dark:shadow-glass-dark lg:col-span-7">
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-3 dark:border-white/10">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Bilingual Conversation Stream
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {getLanguageDisplayName(sourceLanguage)} → {getLanguageDisplayName(targetLanguage)}
            </p>
          </div>
          {sending && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Translating...
            </span>
          )}
        </div>

        <div className="my-4 flex-1 space-y-4 overflow-y-auto pr-1">
          {turns.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-brand-600 dark:bg-brand-500/20 dark:text-brand-300">
                <Mic className="h-6 w-6" />
              </div>
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                Start a live voice or text conversation
              </p>
              <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                Click the glowing orb on the left to speak, or type a message below. Every message is translated via your live backend API.
              </p>
            </div>
          ) : (
            turns.map((turn) => (
              <div key={turn.id} className="space-y-2">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-brand-600 px-4 py-3 text-sm text-white shadow-md">
                  <div className="mb-1 flex items-center justify-between gap-3 text-[10px] uppercase tracking-wider text-brand-100">
                    <span>
                      {turn.viaVoice ? "Spoken" : "Typed"} ·{" "}
                      {getLanguageDisplayName(turn.sourceLanguage)}
                    </span>
                    <span>{turn.timestamp}</span>
                  </div>
                  <p>{turn.originalText}</p>
                </div>

                <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white/90 px-4 py-3 text-sm text-slate-900 shadow-sm dark:border-white/[0.09] dark:bg-[#0b1224] dark:text-white">
                  <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-violetglow-600 dark:text-violetglow-400">
                    {getLanguageDisplayName(turn.targetLanguage)} Translation
                  </div>
                  <p className="leading-relaxed">{turn.translatedText}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        void navigator.clipboard?.writeText(turn.translatedText);
                        onNotify("success", "Translation copied to clipboard.");
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-brand-600 dark:bg-white/10 dark:text-slate-300"
                    >
                      <Copy className="h-3 w-3" />
                      Copy
                    </button>
                    {tts.supported && (
                      <button
                        type="button"
                        onClick={() =>
                          tts.speak(turn.translatedText, turn.targetLanguage, turn.id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-brand-500/10 px-2 py-1 text-[11px] font-medium text-brand-700 hover:bg-brand-500/20 dark:text-brand-200"
                      >
                        <Volume2 className="h-3 w-3" />
                        Listen
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(draft, false);
          }}
          className="flex items-center gap-2 border-t border-slate-200/70 pt-3 dark:border-white/10"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message to translate in chat..."
            className="flex-1 rounded-2xl border border-slate-200/90 bg-white/90 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
          />
          <button
            type="submit"
            disabled={!draft.trim() || sending}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-r from-brand-600 to-violetglow-600 text-white shadow-md transition-opacity hover:opacity-95 disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}

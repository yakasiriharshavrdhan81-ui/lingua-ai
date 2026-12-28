"use client";

import {
  ArrowRight,
  Mic,
  Pause,
  Play,
  Sparkles,
  Volume2,
} from "lucide-react";
import { useState } from "react";
import { FeaturedPacks } from "./FeaturedPacks";
import type { UseTextToSpeechReturn } from "./VoiceControls";

interface HeroSectionProps {
  tts: UseTextToSpeechReturn;
  onStartTranslating: () => void;
  onStartVoice: () => void;
  onSelectPackLanguage: (code: string) => void;
  onViewAllLanguages: () => void;
}

interface PreviewPreset {
  id: string;
  pair: string;
  langCode: string;
  language: string;
  nativeGreeting: string;
  romanized: string;
  prompt: string;
  badge: string;
  rtl?: boolean;
}

const PREVIEW_PRESETS: PreviewPreset[] = [
  {
    id: "te",
    pair: "EN → TE",
    langCode: "te",
    language: "Telugu",
    nativeGreeting: "నమస్కారం",
    romanized: "Namaskāram",
    prompt: "Hello, welcome to LinguaAI",
    badge: "Indic Neural",
  },
  {
    id: "hi",
    pair: "EN → HI",
    langCode: "hi",
    language: "Hindi",
    nativeGreeting: "नमस्ते",
    romanized: "Namaste",
    prompt: "Every language, one platform",
    badge: "HD Voice",
  },
  {
    id: "ja",
    pair: "EN → JA",
    langCode: "ja",
    language: "Japanese",
    nativeGreeting: "こんにちは",
    romanized: "Konnichiwa",
    prompt: "Connect across cultures instantly",
    badge: "Precision",
  },
  {
    id: "fr",
    pair: "EN → FR",
    langCode: "fr",
    language: "French",
    nativeGreeting: "Bonjour",
    romanized: "Bon-zhoor",
    prompt: "Break every language barrier",
    badge: "Express",
  },
];

const MODE_TABS = [
  { id: "studio", label: "AI Studio" },
  { id: "voice", label: "Voice Live" },
  { id: "instant", label: "Instant Pair" },
] as const;

export function HeroSection({
  tts,
  onStartTranslating,
  onStartVoice,
  onSelectPackLanguage,
  onViewAllLanguages,
}: HeroSectionProps) {
  const [activeMode, setActiveMode] = useState<(typeof MODE_TABS)[number]["id"]>("studio");
  const [selectedPreset, setSelectedPreset] = useState<PreviewPreset>(PREVIEW_PRESETS[0]);

  const previewControlId = `hero-preview-${selectedPreset.id}`;
  const isPlaying = tts.activeId === previewControlId && tts.status === "playing";

  const handleTogglePlay = () => {
    if (isPlaying) {
      tts.stop();
      return;
    }
    tts.speak(selectedPreset.nativeGreeting, selectedPreset.langCode, previewControlId);
  };

  return (
    <section
      id="home"
      className="relative overflow-hidden pb-10 pt-8 sm:pb-14 sm:pt-12 lg:pb-16 lg:pt-14"
    >
      {/* Bespoke Dark Mode Vertical Light-Wave Stream */}
      <div className="pointer-events-none absolute inset-0 hidden dark:block">
        <img
          src="/images/hero-wave.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#03050c] via-transparent to-[#03050c]" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#03050c]/60 via-transparent to-[#03050c]" />
        <div className="hero-scanlines absolute inset-0 opacity-60" />
      </div>

      {/* Crisp Light Mode Vertical Aurora Stream */}
      <div className="pointer-events-none absolute inset-0 dark:hidden">
        <div className="absolute left-1/2 top-0 h-[560px] w-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(59,130,246,0.22),rgba(139,92,246,0.14)_45%,rgba(34,211,238,0.08)_70%,transparent_80%)] blur-2xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Main Split Hero */}
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Copy Column */}
          <div className="space-y-6 text-center lg:col-span-6 lg:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-white/80 px-3.5 py-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-cyanglow-400 shadow-[0_0_8px_#22d3ee]" />
              <span>New · Neural voice &amp; text translation in 36+ languages</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.025em] text-slate-950 sm:text-5xl lg:text-[56px] dark:text-white">
              Every Language.
              <br />
              <span className="text-gradient">One Platform</span>
              <span className="text-slate-950 dark:text-white">.</span>
            </h1>

            <p className="mx-auto max-w-lg text-[15px] leading-relaxed text-slate-600 lg:mx-0 dark:text-slate-400">
              LinguaAI turns your text and speech into natural, accurate translations
              across global and Indian languages—with live voice input, natural audio
              playback, auto-detection, and smart AI tone control.
            </p>

            {/* Primary & Secondary Action Pills */}
            <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row lg:justify-start">
              <button
                type="button"
                onClick={onStartTranslating}
                className="btn-glow-blue inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white hover:scale-[1.02] sm:w-auto"
              >
                Start translating
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onStartVoice}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-300/80 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-800 backdrop-blur-md transition-all hover:border-blue-400/60 hover:text-blue-600 sm:w-auto dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-white/30 dark:hover:bg-white/[0.08]"
              >
                <Mic className="h-4 w-4 text-cyanglow-500 dark:text-cyanglow-300" />
                Live voice mode
              </button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-500">
              Powered by real neural translation APIs. Zero exposed keys. Works on web &amp; mobile.
            </p>
          </div>

          {/* Right Floating Glassmorphic Interactive Studio Preview Card */}
          <div className="relative mx-auto w-full max-w-[520px] lg:col-span-6 lg:ml-auto lg:mr-0">
            {/* Soft outer luminous cyan/blue aura */}
            <div className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-blue-600/20 via-cyanglow-400/20 to-violetglow-500/20 blur-3xl dark:from-blue-600/30 dark:via-cyanglow-400/25 dark:to-violetglow-600/25" />

            <div className="hero-studio-card relative overflow-hidden rounded-[28px] p-5 sm:p-6">
              {/* Top Mode Pills Row */}
              <div className="flex items-center justify-between gap-2">
                <span className="hidden text-[11px] font-medium text-slate-500 sm:inline dark:text-slate-400">
                  {selectedPreset.badge}
                </span>

                <div className="mx-auto inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-100/80 p-1 sm:mx-0 dark:border-white/10 dark:bg-white/[0.04]">
                  {MODE_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveMode(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                        activeMode === tab.id
                          ? "bg-white text-slate-900 shadow-sm dark:bg-white/15 dark:text-white"
                          : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      {tab.id === "studio" && <Sparkles className="h-3 w-3 text-cyanglow-400" />}
                      {tab.label}
                    </button>
                  ))}
                </div>

                <span className="hidden text-[11px] font-medium text-emerald-600 sm:inline dark:text-emerald-400">
                  ● Live TTS
                </span>
              </div>

              {/* Center Interactive Circular Preview Ring */}
              <div className="relative my-6 flex items-center justify-center">
                {/* Decorative faint ambient orbit */}
                <div className="pointer-events-none h-48 w-48 rounded-full border border-blue-500/15 bg-gradient-to-b from-blue-500/10 via-cyanglow-400/5 to-transparent p-2 shadow-[0_0_60px_rgba(34,211,238,0.16)] sm:h-52 sm:w-52 dark:border-cyanglow-300/20">
                  <div className="h-full w-full rounded-full border border-dashed border-blue-400/20 dark:border-white/10" />
                </div>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyanglow-300">
                    {activeMode === "voice"
                      ? "Voice Preview"
                      : activeMode === "instant"
                        ? selectedPreset.pair
                        : "Live Translation Sample"}
                  </span>

                  <div
                    dir={selectedPreset.rtl ? "rtl" : "ltr"}
                    className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-white"
                  >
                    {selectedPreset.nativeGreeting}
                  </div>

                  <div className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {selectedPreset.romanized} · {selectedPreset.language}
                  </div>

                  {/* Mini waveform */}
                  <div className="mt-3 flex h-4 items-center justify-center gap-1">
                    {[0.4, 0.9, 0.6, 1, 0.7, 0.85, 0.45].map((scale, i) => (
                      <span
                        key={i}
                        className={`w-0.5 rounded-full bg-gradient-to-t from-blue-500 to-cyanglow-300 transition-all ${
                          isPlaying ? "h-4 animate-wave-bar" : "h-2 opacity-55"
                        }`}
                        style={{
                          animationDelay: `${i * 0.1}s`,
                          transform: isPlaying ? undefined : `scaleY(${scale})`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Flanking Clickable Language Preset Pills */}
                <div className="absolute inset-y-0 left-0 hidden flex-col justify-center gap-2 sm:flex">
                  {PREVIEW_PRESETS.slice(0, 2).map((preset) => {
                    const active = selectedPreset.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedPreset(preset)}
                        className={`rounded-full border px-3 py-1.5 text-left text-[11px] font-medium backdrop-blur-md transition-all ${
                          active
                            ? "border-blue-500/40 bg-blue-500/15 text-blue-700 shadow-sm dark:border-cyanglow-300/40 dark:bg-cyanglow-400/15 dark:text-white"
                            : "border-slate-200/80 bg-white/70 text-slate-600 hover:border-blue-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80">{preset.pair}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="absolute inset-y-0 right-0 hidden flex-col justify-center gap-2 sm:flex">
                  {PREVIEW_PRESETS.slice(2, 4).map((preset) => {
                    const active = selectedPreset.id === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setSelectedPreset(preset)}
                        className={`rounded-full border px-3 py-1.5 text-right text-[11px] font-medium backdrop-blur-md transition-all ${
                          active
                            ? "border-blue-500/40 bg-blue-500/15 text-blue-700 shadow-sm dark:border-cyanglow-300/40 dark:bg-cyanglow-400/15 dark:text-white"
                            : "border-slate-200/80 bg-white/70 text-slate-600 hover:border-blue-300 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <span className="font-mono text-[10px] opacity-80">{preset.pair}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Preset Chips */}
              <div className="no-scrollbar mb-4 flex items-center justify-center gap-1.5 overflow-x-auto sm:hidden">
                {PREVIEW_PRESETS.map((preset) => {
                  const active = selectedPreset.id === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setSelectedPreset(preset)}
                      className={`shrink-0 rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium ${
                        active
                          ? "border-blue-500/40 bg-blue-500/15 text-blue-700 dark:border-cyanglow-300/40 dark:text-cyanglow-300"
                          : "border-slate-200 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400"
                      }`}
                    >
                      {preset.pair}
                    </button>
                  );
                })}
              </div>

              {/* Bottom Prompt & Real Audio Playback Bar */}
              <div className="space-y-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      Prompt: &ldquo;{selectedPreset.prompt}&rdquo;
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      disabled={!tts.supported}
                      title={`Hear ${selectedPreset.language} pronunciation`}
                      aria-label={
                        isPlaying
                          ? `Pause ${selectedPreset.language} preview`
                          : `Play ${selectedPreset.language} preview`
                      }
                      className="btn-glow-blue inline-flex h-9 w-9 items-center justify-center rounded-full text-white disabled:opacity-40"
                    >
                      {isPlaying ? (
                        <Pause className="h-3.5 w-3.5 fill-current" />
                      ) : (
                        <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectPackLanguage(selectedPreset.langCode)}
                      title="Open in full translator"
                      className="inline-flex h-9 items-center gap-1 rounded-full border border-slate-200/90 bg-white/80 px-3 text-[11px] font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-white/15 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:border-cyanglow-300/50 dark:hover:text-white"
                    >
                      <Volume2 className="h-3 w-3 opacity-70" />
                      Try
                    </button>
                  </div>
                </div>

                {/* Sleek Audio Progress Track */}
                <div className="space-y-1">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/10">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r from-blue-500 via-indigo-400 to-cyanglow-300 transition-all duration-700 ${
                        isPlaying ? "w-4/5 animate-pulse" : "w-1/3"
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between font-mono text-[10px] text-slate-400 dark:text-slate-500">
                    <span>{isPlaying ? "Speaking..." : "Sample Audio"}</span>
                    <span>{selectedPreset.language} · TTS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Featured Language Packs Row — Mirrors Reference Showcase Below Hero */}
        <FeaturedPacks
          tts={tts}
          onSelectLanguage={onSelectPackLanguage}
          onViewAll={onViewAllLanguages}
        />
      </div>
    </section>
  );
}

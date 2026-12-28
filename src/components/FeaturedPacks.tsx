"use client";

import { ArrowRight, Pause, Play } from "lucide-react";
import type { UseTextToSpeechReturn } from "./VoiceControls";

interface LanguagePack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  image: string;
  sampleLangCode: string;
  samplePhrase: string;
  languages: string;
}

const LANGUAGE_PACKS: LanguagePack[] = [
  {
    id: "indic",
    title: "Indic Neural Pack",
    subtitle: "నమస్కారం · नमस्ते · வணக்கம்",
    badge: "Popular",
    badgeColor:
      "border-blue-500/30 bg-blue-500/15 text-blue-700 dark:border-blue-400/30 dark:text-blue-200",
    image: "/images/pack-indic.jpg",
    sampleLangCode: "te",
    samplePhrase: "నమస్కారం, ఎలా ఉన్నారు?",
    languages: "Telugu · Hindi · Tamil · Kannada",
  },
  {
    id: "europe",
    title: "European Express",
    subtitle: "Bonjour · Hola · Hallo",
    badge: "HD Audio",
    badgeColor:
      "border-cyanglow-500/30 bg-cyanglow-500/15 text-cyanglow-700 dark:border-cyanglow-400/30 dark:text-cyanglow-200",
    image: "/images/pack-europe.jpg",
    sampleLangCode: "fr",
    samplePhrase: "Bonjour, bienvenue sur LinguaAI.",
    languages: "French · Spanish · German · Italian",
  },
  {
    id: "eastasia",
    title: "East Asia Precision",
    subtitle: "こんにちは · 안녕하세요 · 你好",
    badge: "Neural",
    badgeColor:
      "border-violetglow-500/30 bg-violetglow-500/15 text-violetglow-700 dark:border-violetglow-400/30 dark:text-violetglow-200",
    image: "/images/pack-eastasia.jpg",
    sampleLangCode: "ja",
    samplePhrase: "こんにちは、世界。",
    languages: "Japanese · Korean · Mandarin",
  },
  {
    id: "mena",
    title: "MENA & RTL Studio",
    subtitle: "مرحباً · اردو · سلام",
    badge: "RTL Ready",
    badgeColor:
      "border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-200",
    image: "/images/pack-mena.jpg",
    sampleLangCode: "ar",
    samplePhrase: "مرحباً بك في لينجوا إيه آي.",
    languages: "Arabic · Urdu · Hebrew · Persian",
  },
];

interface FeaturedPacksProps {
  tts: UseTextToSpeechReturn;
  onSelectLanguage: (code: string) => void;
  onViewAll: () => void;
}

export function FeaturedPacks({
  tts,
  onSelectLanguage,
  onViewAll,
}: FeaturedPacksProps) {
  return (
    <div className="mt-12 sm:mt-16">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-cyanglow-400 shadow-[0_0_10px_#22d3ee]" />
            <h2 className="font-display text-base font-semibold tracking-tight text-slate-900 sm:text-lg dark:text-white">
              Featured language packs
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Handpicked regional voice &amp; script packs ready for instant neural translation.
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAll}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-cyanglow-300"
        >
          View all 36+
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LANGUAGE_PACKS.map((pack) => {
          const controlId = `pack-${pack.id}`;
          const isPlaying = tts.activeId === controlId && tts.status === "playing";

          return (
            <div
              key={pack.id}
              role="button"
              tabIndex={0}
              onClick={() => onSelectLanguage(pack.sampleLangCode)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectLanguage(pack.sampleLangCode);
                }
              }}
              className="featured-card-surface group cursor-pointer overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/50 hover:shadow-glass dark:hover:border-cyanglow-300/35 dark:hover:shadow-[0_20px_50px_-15px_rgba(37,99,235,0.35)]"
            >
              {/* Artwork Thumbnail */}
              <div className="relative h-32 w-full overflow-hidden bg-obsidian-950">
                <img
                  src={pack.image}
                  alt={pack.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#050812] via-[#050812]/25 to-transparent" />

                {/* Circular Glowing Play Voice Button */}
                {tts.supported && (
                  <button
                    type="button"
                    aria-label={
                      isPlaying
                        ? `Pause ${pack.title} voice preview`
                        : `Preview ${pack.title} pronunciation`
                    }
                    title={`Hear greeting: ${pack.samplePhrase}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isPlaying) {
                        tts.stop();
                      } else {
                        tts.speak(pack.samplePhrase, pack.sampleLangCode, controlId);
                      }
                    }}
                    className="btn-glow-blue absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full text-white transition-transform hover:scale-110"
                  >
                    {isPlaying ? (
                      <Pause className="h-3.5 w-3.5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                    )}
                  </button>
                )}
              </div>

              {/* Card Body */}
              <div className="space-y-1.5 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate font-display text-sm font-semibold text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-cyanglow-300">
                    {pack.title}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${pack.badgeColor}`}
                  >
                    {pack.badge}
                  </span>
                </div>

                <p className="truncate text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {pack.subtitle}
                </p>

                <p className="truncate text-[10px] text-slate-400 dark:text-slate-500">
                  {pack.languages}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

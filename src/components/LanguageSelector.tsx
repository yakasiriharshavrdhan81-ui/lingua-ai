"use client";

import { Check, ChevronDown, Clock, Search, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AUTO_DETECT_CODE,
  findLanguageByCode,
  SUPPORTED_LANGUAGES,
  type LanguageOption,
} from "@/lib/languages";

interface LanguageSelectorProps {
  value: string;
  onChange: (code: string) => void;
  allowAutoDetect?: boolean;
  detectedLanguageCode?: string;
  recentLanguages?: string[];
  label?: string;
  disabled?: boolean;
}

export function LanguageSelector({
  value,
  onChange,
  allowAutoDetect = false,
  detectedLanguageCode,
  recentLanguages = [],
  label,
  disabled = false,
}: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setQuery("");
    }
  }, [open]);

  const selectedLang = useMemo(() => findLanguageByCode(value), [value]);
  const detectedLang = useMemo(
    () => (detectedLanguageCode ? findLanguageByCode(detectedLanguageCode) : undefined),
    [detectedLanguageCode]
  );

  const recentOptions = useMemo(() => {
    return recentLanguages
      .map((code) => findLanguageByCode(code))
      .filter((lang): lang is LanguageOption => Boolean(lang))
      .slice(0, 5);
  }, [recentLanguages]);

  const filteredLanguages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  const popularLanguages = useMemo(
    () => filteredLanguages.filter((l) => l.popular),
    [filteredLanguages]
  );
  const otherLanguages = useMemo(
    () => filteredLanguages.filter((l) => !l.popular),
    [filteredLanguages]
  );

  const displayTitle =
    value === AUTO_DETECT_CODE
      ? detectedLang
        ? `Auto · ${detectedLang.name}`
        : "Auto-Detect"
      : selectedLang?.name || value.toUpperCase();

  const displaySub =
    value === AUTO_DETECT_CODE
      ? detectedLang
        ? "Detected automatically"
        : "Smart detection"
      : selectedLang?.nativeName;

  const renderRow = (lang: LanguageOption) => {
    const isSelected = value.toLowerCase() === lang.code.toLowerCase();
    return (
      <button
        key={lang.code}
        type="button"
        onClick={() => {
          onChange(lang.code);
          setOpen(false);
        }}
        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
          isSelected
            ? "bg-gradient-to-r from-brand-500/15 to-cyanglow-500/10 text-brand-700 dark:from-brand-500/25 dark:to-cyanglow-500/15 dark:text-cyanglow-300"
            : "text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-white/5"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md bg-slate-100 font-mono text-[10px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {lang.flag}
          </span>
          <div className="min-w-0">
            <div className="truncate font-medium">{lang.name}</div>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              {lang.nativeName}
            </div>
          </div>
        </div>
        {isSelected && <Check className="h-4 w-4 shrink-0 text-brand-600 dark:text-cyanglow-300" />}
      </button>
    );
  };

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      {label && (
        <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
      )}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white/90 px-3.5 py-2.5 text-left shadow-sm transition-all hover:border-blue-400/70 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[0.1] dark:bg-[#070c1a]/90 dark:hover:border-cyanglow-300/45"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {value === AUTO_DETECT_CODE ? (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 via-violetglow-500 to-cyanglow-500 text-white shadow-sm">
              <Sparkles className="h-4 w-4" />
            </span>
          ) : (
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500/15 to-cyanglow-500/15 font-mono text-[11px] font-bold text-brand-700 dark:text-cyanglow-300">
              {selectedLang?.flag || value.slice(0, 2).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {displayTitle}
            </div>
            {displaySub && (
              <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {displaySub}
              </div>
            )}
          </div>
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            open ? "rotate-180 text-brand-500 dark:text-cyanglow-300" : ""
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-2 w-full min-w-[240px] overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 p-2.5 shadow-2xl backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#070b17]/95">
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search language or native script..."
              className="w-full rounded-xl border border-slate-200/80 bg-slate-50/90 py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
            />
          </div>

          <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {allowAutoDetect && !query.trim() && (
              <button
                type="button"
                onClick={() => {
                  onChange(AUTO_DETECT_CODE);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-colors ${
                  value === AUTO_DETECT_CODE
                    ? "bg-gradient-to-r from-brand-500/15 via-violetglow-500/15 to-cyanglow-500/15 text-brand-700 dark:text-cyanglow-300"
                    : "text-slate-700 hover:bg-slate-100/80 dark:text-slate-200 dark:hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-6 w-7 items-center justify-center rounded-md bg-gradient-to-br from-brand-500 via-violetglow-500 to-cyanglow-500 text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <div className="font-semibold">Auto-Detect Language</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Identify source language automatically
                    </div>
                  </div>
                </div>
                {value === AUTO_DETECT_CODE && (
                  <Check className="h-4 w-4 text-brand-600 dark:text-cyanglow-300" />
                )}
              </button>
            )}

            {!query.trim() && recentOptions.length > 0 && (
              <div className="px-1 pt-1">
                <div className="mb-1.5 flex items-center gap-1 px-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <Clock className="h-3 w-3" />
                  Recent
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentOptions.map((lang) => (
                    <button
                      key={`recent-${lang.code}`}
                      type="button"
                      onClick={() => {
                        onChange(lang.code);
                        setOpen(false);
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        value.toLowerCase() === lang.code.toLowerCase()
                          ? "border-brand-500 bg-brand-500/15 text-brand-700 dark:border-cyanglow-300 dark:text-cyanglow-300"
                          : "border-slate-200/80 bg-slate-50 text-slate-700 hover:border-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                      }`}
                    >
                      <span className="font-mono text-[9px] opacity-70">{lang.flag}</span>
                      {lang.name.split(" (")[0]}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {popularLanguages.length > 0 && (
              <div>
                <div className="px-2 pb-1 pt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Popular Languages
                </div>
                <div className="space-y-0.5">{popularLanguages.map(renderRow)}</div>
              </div>
            )}

            {otherLanguages.length > 0 && (
              <div>
                <div className="px-2 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  All Supported Languages
                </div>
                <div className="space-y-0.5">{otherLanguages.map(renderRow)}</div>
              </div>
            )}

            {filteredLanguages.length === 0 && (
              <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                No matching language found for &ldquo;{query}&rdquo;.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

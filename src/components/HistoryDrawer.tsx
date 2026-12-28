"use client";

import {
  ArrowUpRight,
  Copy,
  History,
  Search,
  Share2,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { getLanguageDisplayName } from "@/lib/languages";
import type { HistoryEntry } from "@/lib/types";
import { EmptyHistoryIllustration } from "./Illustrations";

interface HistoryPanelProps {
  entries: HistoryEntry[];
  onToggleStar: (id: string) => void;
  onDelete: (id: string) => void;
  onRequestClearAll: () => void;
  onRestore: (entry: HistoryEntry) => void;
  onCopy: (text: string) => void;
  onShare: (entry: HistoryEntry) => void;
}

export function HistoryPanel({
  entries,
  onToggleStar,
  onDelete,
  onRequestClearAll,
  onRestore,
  onCopy,
  onShare,
}: HistoryPanelProps) {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"all" | "favourites">("all");

  const favCount = useMemo(() => entries.filter((e) => e.starred).length, [entries]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (tab === "favourites" && !entry.starred) return false;
      if (!q) return true;
      return (
        entry.sourceText.toLowerCase().includes(q) ||
        entry.translatedText.toLowerCase().includes(q) ||
        getLanguageDisplayName(entry.targetLanguage).toLowerCase().includes(q) ||
        getLanguageDisplayName(entry.detectedSourceLanguage || entry.sourceLanguage)
          .toLowerCase()
          .includes(q)
      );
    });
  }, [entries, search, tab]);

  return (
    <section
      id="history"
      className="glass-card rounded-3xl p-5 shadow-glass dark:shadow-glass-dark sm:p-6"
    >
      <div className="flex flex-col gap-4 border-b border-slate-200/70 pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-white/10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500/15 via-violetglow-500/15 to-cyanglow-500/15 text-brand-600 dark:text-cyanglow-300">
            <History className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
              Translation History & Favourites
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Privately saved in local browser storage. Bookmark key phrases for instant recall.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100/90 p-1 dark:bg-white/5">
            <button
              type="button"
              onClick={() => setTab("all")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === "all"
                  ? "bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              All ({entries.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("favourites")}
              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                tab === "favourites"
                  ? "bg-white text-amber-600 shadow-sm dark:bg-amber-500/25 dark:text-amber-200"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${tab === "favourites" ? "fill-current" : ""}`} />
              Favourites ({favCount})
            </button>
          </div>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={onRequestClearAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
          )}
        </div>
      </div>

      <div className="relative mt-4">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search saved translations, phrases, or languages..."
          className="w-full rounded-2xl border border-slate-200/80 bg-white/85 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
        />
      </div>

      <div className="mt-4 space-y-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <EmptyHistoryIllustration />
            <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
              {entries.length === 0
                ? "No saved translations yet"
                : tab === "favourites" && favCount === 0
                  ? "No favourite translations bookmarked"
                  : "No matching entries found"}
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              {entries.length === 0
                ? "Translate text in the studio above and every translation will appear here automatically."
                : tab === "favourites" && favCount === 0
                  ? "Click the star icon on any translation to save it to your favourites list."
                  : "Try clearing your search filter to see all saved translations."}
            </p>
          </div>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="group rounded-2xl border border-slate-200/80 bg-white/75 p-4 transition-all hover:border-brand-400/50 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-cyanglow-300/40"
            >
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-700 dark:text-cyanglow-300">
                  <span>
                    {getLanguageDisplayName(
                      entry.detectedSourceLanguage || entry.sourceLanguage
                    )}
                  </span>
                  <span className="text-slate-400">→</span>
                  <span>{getLanguageDisplayName(entry.targetLanguage)}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-500 dark:bg-white/10 dark:text-slate-300">
                    {entry.provider}
                  </span>
                  <span className="text-[10px] font-normal text-slate-400">
                    {new Date(entry.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleStar(entry.id)}
                    title={entry.starred ? "Remove from favourites" : "Add to favourites"}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-amber-500 dark:hover:bg-white/10"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        entry.starred ? "fill-amber-400 text-amber-400" : ""
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopy(entry.translatedText)}
                    title="Copy translation"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-brand-500 dark:hover:bg-white/10"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onShare(entry)}
                    title="Share translation"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-cyanglow-500 dark:hover:bg-white/10"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRestore(entry)}
                    title="Open in translator"
                    className="inline-flex items-center gap-1 rounded-lg bg-brand-500/10 px-2.5 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-500/20 dark:bg-cyanglow-400/15 dark:text-cyanglow-300"
                  >
                    Open
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    title="Delete entry"
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <p className="line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {entry.sourceText}
                </p>
                <p className="line-clamp-3 text-xs font-semibold leading-relaxed text-slate-900 dark:text-white">
                  {entry.translatedText}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

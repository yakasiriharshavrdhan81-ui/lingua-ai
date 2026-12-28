"use client";

import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  Copy,
  Download,
  Keyboard,
  Languages,
  Loader2,
  Menu,
  PhoneCall,
  ServerCrash,
  Share2,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AUTO_DETECT_CODE,
  findLanguageByCode,
  getLanguageDisplayName,
} from "@/lib/languages";
import type {
  AiAssistResponse,
  ApiErrorPayload,
  DirectTranslationResponse,
  HistoryEntry,
  ProviderHealthResponse,
  ToneOption,
} from "@/lib/types";
import { MAX_TRANSLATE_CHARS } from "@/lib/validation";
import { AiSmartPanel } from "./AiSmartPanel";
import { ConfirmModal } from "./ConfirmModal";
import { HeroSection } from "./HeroSection";
import { HistoryPanel } from "./HistoryDrawer";
import { EmptyTranslationIllustration } from "./Illustrations";
import { LandingSections } from "./LandingSections";
import { LanguageSelector } from "./LanguageSelector";
import { MobileBottomNav, type MobileNavSection } from "./MobileBottomNav";
import { SetupModal } from "./SetupModal";
import { ShortcutsModal } from "./ShortcutsModal";
import { ThemeToggle } from "./ThemeToggle";
import { VoiceChatMode } from "./VoiceChatMode";
import {
  MicInputControl,
  SpeechPlayerBar,
  useSpeechToText,
  useTextToSpeech,
} from "./VoiceControls";

type StudioMode = "studio" | "voice-chat";

interface ToastMessage {
  id: string;
  type: "success" | "error";
  text: string;
}

const HISTORY_STORAGE_KEY = "linguaai-history-v1";
const RECENT_LANGS_KEY = "linguaai-recent-langs-v1";

const SAMPLE_PROMPTS = [
  {
    label: "Greeting",
    text: "Hello! Welcome to LinguaAI. How are you doing today?",
  },
  {
    label: "Traveler",
    text: "Excuse me, could you tell me where the nearest train station is and which platform goes to the city center?",
  },
  {
    label: "Business",
    text: "Could we reschedule tomorrow's product review to 3:00 PM? I want to share the updated localization metrics with the team.",
  },
  {
    label: "Learning",
    text: "Learning a new language opens doors to deeper cultural understanding, better friendships, and global opportunities.",
  },
];

const NAV_LINKS = [
  { label: "Studio", href: "#translate" },
  { label: "Features", href: "#features" },
  { label: "Languages", href: "#languages" },
  { label: "History", href: "#history" },
  { label: "About", href: "#about" },
  { label: "FAQ", href: "#faq" },
];

export function LinguaWorkspace() {
  const [studioMode, setStudioMode] = useState<StudioMode>("studio");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [mobileNavActive, setMobileNavActive] = useState<MobileNavSection>("home");

  const [sourceLanguage, setSourceLanguage] = useState<string>(AUTO_DETECT_CODE);
  const [targetLanguage, setTargetLanguage] = useState<string>("te");
  const [pronunciationLang, setPronunciationLang] = useState<string>("te");
  const [recentLanguages, setRecentLanguages] = useState<string[]>([
    "te",
    "hi",
    "es",
    "fr",
    "ja",
  ]);
  const [sourceText, setSourceText] = useState<string>("");

  const [directResult, setDirectResult] = useState<DirectTranslationResponse | null>(null);
  const [translating, setTranslating] = useState<boolean>(false);
  const [translateError, setTranslateError] = useState<ApiErrorPayload | null>(null);
  const [instantMode, setInstantMode] = useState<boolean>(false);

  // Optional AI Smart Studio state
  const [tone, setTone] = useState<ToneOption>("professional");
  const [aiEnabled, setAiEnabled] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AiAssistResponse | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<ApiErrorPayload | null>(null);

  // Health, Modals & UI state
  const [health, setHealth] = useState<ProviderHealthResponse | null>(null);
  const [setupOpen, setSetupOpen] = useState<boolean>(false);
  const [shortcutsOpen, setShortcutsOpen] = useState<boolean>(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false);
  const [copiedOutput, setCopiedOutput] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const tts = useTextToSpeech();
  const stt = useSpeechToText(sourceLanguage);

  const notify = useCallback((type: "success" | "error", text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const recordRecentLanguage = useCallback((code: string) => {
    if (!code || code === AUTO_DETECT_CODE) return;
    setRecentLanguages((prev) => {
      const next = [code, ...prev.filter((c) => c !== code)].slice(0, 6);
      try {
        localStorage.setItem(RECENT_LANGS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const refreshHealth = useCallback(async () => {
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as ProviderHealthResponse;
        setHealth(data);
      }
    } catch {
      // Ignore transient health errors
    }
  }, []);

  useEffect(() => {
    void refreshHealth();
    try {
      const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (rawHistory) {
        const parsed = JSON.parse(rawHistory) as HistoryEntry[];
        if (Array.isArray(parsed)) setHistory(parsed);
      }
      const rawRecent = localStorage.getItem(RECENT_LANGS_KEY);
      if (rawRecent) {
        const parsedRecent = JSON.parse(rawRecent) as string[];
        if (Array.isArray(parsedRecent) && parsedRecent.length > 0) {
          setRecentLanguages(parsedRecent);
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, [refreshHealth]);

  useEffect(() => {
    setPronunciationLang(targetLanguage);
  }, [targetLanguage]);

  const persistHistory = useCallback((next: HistoryEntry[]) => {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next.slice(0, 80)));
    } catch {
      // Ignore quota errors
    }
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleSourceLanguageChange = useCallback(
    (code: string) => {
      setSourceLanguage(code);
      recordRecentLanguage(code);
    },
    [recordRecentLanguage]
  );

  const handleTargetLanguageChange = useCallback(
    (code: string) => {
      setTargetLanguage(code);
      recordRecentLanguage(code);
    },
    [recordRecentLanguage]
  );

  const runAiAssist = useCallback(
    async (params?: {
      text?: string;
      directText?: string;
      overrideTone?: ToneOption;
      srcLang?: string;
      tgtLang?: string;
    }) => {
      const textToAnalyze = (params?.text ?? sourceText).trim();
      if (!textToAnalyze) return;

      const selectedTone = params?.overrideTone ?? tone;
      setAiLoading(true);
      setAiError(null);

      try {
        const res = await fetch("/api/ai-assist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: textToAnalyze,
            directTranslation: params?.directText ?? directResult?.translatedText,
            sourceLanguage: params?.srcLang ?? sourceLanguage,
            targetLanguage: params?.tgtLang ?? targetLanguage,
            tone: selectedTone,
            includeGrammarFix: true,
            includeAlternatives: true,
            includeExplanation: true,
            includeSimplification: true,
            includeTransliteration: true,
            includeVocabulary: true,
          }),
        });

        const payload = await res.json();
        if (!res.ok) {
          setAiError(payload as ApiErrorPayload);
          return;
        }

        setAiResult(payload as AiAssistResponse);
      } catch {
        setAiError({
          code: "NETWORK_ERROR",
          message: "Unable to reach AI Smart Studio endpoint.",
        });
      } finally {
        setAiLoading(false);
      }
    },
    [sourceText, tone, directResult?.translatedText, sourceLanguage, targetLanguage]
  );

  const handleTranslate = useCallback(
    async (overrideText?: string) => {
      const textToTranslate = (overrideText ?? sourceText).trim();
      if (!textToTranslate) {
        setTranslateError({
          code: "EMPTY_INPUT",
          message: "Please enter or speak some text before translating.",
        });
        return;
      }

      if (textToTranslate.length > MAX_TRANSLATE_CHARS) {
        setTranslateError({
          code: "CHAR_LIMIT",
          message: `Input exceeds the ${MAX_TRANSLATE_CHARS.toLocaleString()} character limit.`,
        });
        return;
      }

      setTranslating(true);
      setTranslateError(null);

      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: textToTranslate,
            sourceLanguage,
            targetLanguage,
          }),
        });

        const payload = await res.json();
        if (!res.ok) {
          const err = payload as ApiErrorPayload;
          setTranslateError(err);
          setDirectResult(null);
          notify("error", err.message);
          return;
        }

        const data = payload as DirectTranslationResponse;
        setDirectResult(data);
        recordRecentLanguage(targetLanguage);
        if (data.detectedSourceLanguage) {
          recordRecentLanguage(data.detectedSourceLanguage);
        }

        const newEntry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          createdAt: new Date().toISOString(),
          sourceText: textToTranslate,
          translatedText: data.translatedText,
          sourceLanguage: data.sourceLanguage,
          detectedSourceLanguage: data.detectedSourceLanguage,
          targetLanguage: data.targetLanguage,
          provider: data.provider === "google" ? "Google Cloud" : "Azure Translator",
        };
        persistHistory([newEntry, ...history.slice(0, 79)]);

        if (aiEnabled) {
          void runAiAssist({
            text: textToTranslate,
            directText: data.translatedText,
            srcLang: data.detectedSourceLanguage || sourceLanguage,
            tgtLang: targetLanguage,
          });
        }
      } catch {
        const err: ApiErrorPayload = {
          code: "NETWORK_ERROR",
          message: "Network error while contacting the translation server.",
        };
        setTranslateError(err);
        notify("error", err.message);
      } finally {
        setTranslating(false);
      }
    },
    [
      sourceText,
      sourceLanguage,
      targetLanguage,
      history,
      persistHistory,
      recordRecentLanguage,
      aiEnabled,
      runAiAssist,
      notify,
    ]
  );

  // Instant Auto-Translate debounce
  useEffect(() => {
    if (!instantMode || studioMode !== "studio") return;
    if (!sourceText.trim()) {
      setDirectResult(null);
      setTranslateError(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void handleTranslate();
    }, 750);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceText, sourceLanguage, targetLanguage, instantMode, studioMode, handleTranslate]);

  const handleSwapLanguages = useCallback(() => {
    const resolvedSource =
      sourceLanguage === AUTO_DETECT_CODE
        ? directResult?.detectedSourceLanguage || ""
        : sourceLanguage;

    if (!resolvedSource) {
      notify("error", "Select a source language or translate first before swapping.");
      return;
    }

    const previousOutput = directResult?.translatedText;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(resolvedSource);

    if (previousOutput) {
      setSourceText(previousOutput);
      setDirectResult(null);
      setAiResult(null);
    }
    notify("success", "Languages swapped.");
  }, [sourceLanguage, targetLanguage, directResult, notify]);

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip) {
        notify("error", "Your clipboard is empty.");
        return;
      }
      setSourceText(clip.slice(0, MAX_TRANSLATE_CHARS));
      notify("success", "Text pasted from clipboard.");
    } catch {
      notify("error", "Clipboard access denied by browser. Use Ctrl+V / Cmd+V directly.");
    }
  };

  const handleCopy = useCallback(
    async (text: string, label = "Translation") => {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedOutput(true);
        notify("success", `${label} copied to clipboard.`);
        setTimeout(() => setCopiedOutput(false), 1600);
      } catch {
        notify("error", "Could not copy text to clipboard.");
      }
    },
    [notify]
  );

  const handleShare = useCallback(
    async (textToShare: string, sourceTxt: string, srcCode: string, tgtCode: string) => {
      const title = `LinguaAI Translation (${getLanguageDisplayName(srcCode)} → ${getLanguageDisplayName(tgtCode)})`;
      const shareBody = `${title}\n\n${sourceTxt}\n\n→ ${textToShare}`;
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title, text: shareBody });
          notify("success", "Translation shared.");
          return;
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") return;
        }
      }
      await handleCopy(shareBody, "Formatted translation");
    },
    [handleCopy, notify]
  );

  const handleDownloadTxt = () => {
    if (!directResult?.translatedText) return;
    const srcName = getLanguageDisplayName(
      directResult.detectedSourceLanguage || sourceLanguage
    );
    const tgtName = getLanguageDisplayName(targetLanguage);

    const lines = [
      "LinguaAI – Translation Export",
      `Date: ${new Date().toLocaleString()}`,
      `Direction: ${srcName} -> ${tgtName}`,
      `Provider: ${directResult.provider === "google" ? "Google Cloud Translation API" : "Microsoft Azure Translator"}`,
      "",
      "--- ORIGINAL TEXT ---",
      sourceText.trim(),
      "",
      "--- TRANSLATED TEXT ---",
      directResult.translatedText,
    ];

    if (aiResult?.smartTranslation) {
      lines.push(
        "",
        `--- AI SMART TRANSLATION (${aiResult.tone.toUpperCase()}) ---`,
        aiResult.smartTranslation
      );
    }
    if (aiResult?.transliteration?.targetTransliteration) {
      lines.push(
        "",
        "--- TRANSLITERATION ---",
        aiResult.transliteration.targetTransliteration
      );
    }

    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `linguaai-${targetLanguage}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify("success", "Downloaded translation as TXT.");
  };

  const handleClear = () => {
    setSourceText("");
    setDirectResult(null);
    setAiResult(null);
    setTranslateError(null);
    setAiError(null);
    tts.stop();
  };

  const handleToggleMic = useCallback(async () => {
    if (stt.isListening) {
      stt.stopListening();
      return;
    }
    setStudioMode("studio");
    scrollToSection("translate");
    await stt.startListening((spokenText) => {
      setSourceText((prev) => {
        const next = prev.trim() ? `${prev.trim()} ${spokenText}` : spokenText;
        return next.slice(0, MAX_TRANSLATE_CHARS);
      });
    });
  }, [stt, scrollToSection]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSetupOpen(false);
        setShortcutsOpen(false);
        setConfirmClearOpen(false);
        setMobileMenuOpen(false);
        return;
      }

      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;

      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        scrollToSection("translate");
        setStudioMode("studio");
        setTimeout(() => textareaRef.current?.focus(), 120);
      } else if (e.shiftKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        handleSwapLanguages();
      } else if (e.shiftKey && e.key.toLowerCase() === "c" && directResult?.translatedText) {
        e.preventDefault();
        void handleCopy(directResult.translatedText);
      } else if (e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        void handleToggleMic();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [directResult, handleCopy, handleSwapLanguages, handleToggleMic, scrollToSection]);

  const currentHistoryMatch = useMemo(() => {
    if (!directResult) return undefined;
    return history.find(
      (h) =>
        h.sourceText === sourceText.trim() &&
        h.translatedText === directResult.translatedText &&
        h.targetLanguage === directResult.targetLanguage
    );
  }, [history, directResult, sourceText]);

  const handleStarCurrent = () => {
    if (!currentHistoryMatch) return;
    const willStar = !currentHistoryMatch.starred;
    persistHistory(
      history.map((item) =>
        item.id === currentHistoryMatch.id ? { ...item, starred: willStar } : item
      )
    );
    notify("success", willStar ? "Saved to favourites." : "Removed from favourites.");
  };

  const handleMobileNavSelect = (section: MobileNavSection) => {
    setMobileNavActive(section);
    scrollToSection(section);
  };

  const sourceMeta = findLanguageByCode(
    directResult?.detectedSourceLanguage || sourceLanguage
  );
  const targetMeta = findLanguageByCode(targetLanguage);
  const charCount = sourceText.length;
  const isOverLimit = charCount > MAX_TRANSLATE_CHARS;

  return (
    <div className="min-h-screen overflow-x-clip">
      {/* Sticky Obsidian Glassmorphic Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-2xl dark:border-white/[0.07] dark:bg-[#03050c]/75">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Minimalist Refined Logo */}
          <a href="#home" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-cyanglow-400 text-white shadow-[0_0_20px_rgba(59,130,246,0.45)]">
              <Languages className="h-4 w-4" />
            </div>
            <div className="leading-none">
              <span className="font-display text-base font-bold tracking-tight text-slate-950 dark:text-white">
                LINGUA<span className="text-blue-600 dark:text-cyanglow-300">AI</span>
              </span>
              <p className="mt-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.22em] text-slate-500 dark:text-slate-500">
                Translate
              </p>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Header Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShortcutsOpen(true)}
              title="Keyboard Shortcuts (⌘K)"
              aria-label="Keyboard Shortcuts"
              className="hidden h-9 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 text-[11px] font-medium text-slate-600 transition-all hover:border-blue-400/60 hover:text-blue-600 md:inline-flex dark:border-white/[0.09] dark:bg-white/[0.03] dark:text-slate-400 dark:hover:border-white/20 dark:hover:text-white"
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Shortcuts</span>
            </button>

            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-[11px] font-medium transition-all ${
                health?.translation.configured
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300"
                  : "border-amber-400/35 bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  health?.translation.configured
                    ? "bg-emerald-500 shadow-[0_0_8px_#10b981]"
                    : "animate-pulse bg-amber-400"
                }`}
              />
              <span className="hidden sm:inline">
                {health?.translation.configured ? "API Live" : "API Setup"}
              </span>
              <span className="sm:hidden">API</span>
            </button>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => {
                setStudioMode("studio");
                scrollToSection("translate");
                setTimeout(() => textareaRef.current?.focus(), 180);
              }}
              className="btn-glow-blue hidden h-9 items-center gap-1.5 rounded-full px-4 text-xs font-semibold text-white sm:inline-flex"
            >
              Translate
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200/80 bg-white/80 text-slate-700 lg:hidden dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Dropdown Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200/70 bg-white/95 px-4 py-3 backdrop-blur-2xl lg:hidden dark:border-white/[0.08] dark:bg-[#060914]/95">
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* HERO & FEATURED LANGUAGE PACKS */}
      <HeroSection
        tts={tts}
        onStartTranslating={() => {
          setStudioMode("studio");
          scrollToSection("translate");
          setTimeout(() => textareaRef.current?.focus(), 200);
        }}
        onStartVoice={() => {
          setStudioMode("voice-chat");
          scrollToSection("translate");
          void handleToggleMic();
        }}
        onSelectPackLanguage={(code) => {
          handleTargetLanguageChange(code);
          setStudioMode("studio");
          scrollToSection("translate");
          notify("success", `Target language set to ${getLanguageDisplayName(code)}.`);
        }}
        onViewAllLanguages={() => scrollToSection("languages")}
      />

      {/* MAIN TRANSLATION WORKSPACE & HISTORY */}
      <main className="mx-auto max-w-7xl space-y-12 px-4 pb-16 sm:px-6">
        <section id="translate" className="space-y-5">
          {/* Section Title + Mode Switcher */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brand-700 dark:border-cyanglow-300/20 dark:bg-cyanglow-400/10 dark:text-cyanglow-300">
                <Sparkles className="h-3 w-3" />
                Live Workspace
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Translation Dashboard
              </h2>
            </div>

            <div className="inline-flex w-full rounded-2xl bg-slate-200/60 p-1 sm:w-auto dark:bg-white/10">
              <button
                type="button"
                onClick={() => setStudioMode("studio")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-initial ${
                  studioMode === "studio"
                    ? "bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                Text Studio
              </button>
              <button
                type="button"
                onClick={() => setStudioMode("voice-chat")}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all sm:flex-initial ${
                  studioMode === "voice-chat"
                    ? "bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                }`}
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Voice Conversation
              </button>
            </div>
          </div>

          {/* Helpful API Unconfigured Notice */}
          {health && !health.translation.configured && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 p-4 text-xs text-amber-950 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-100">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" />
                <div>
                  <span className="font-bold">
                    Real translation API key not configured yet.
                  </span>{" "}
                  LinguaAI never uses fake translations. Add{" "}
                  <code className="rounded bg-amber-900/10 px-1 py-0.5 font-mono dark:bg-white/10">
                    GOOGLE_TRANSLATE_API_KEY
                  </code>{" "}
                  or{" "}
                  <code className="rounded bg-amber-900/10 px-1 py-0.5 font-mono dark:bg-white/10">
                    AZURE_TRANSLATOR_KEY
                  </code>{" "}
                  in <code className="font-mono">.env.local</code> to translate live.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSetupOpen(true)}
                className="shrink-0 rounded-xl bg-amber-900 px-3.5 py-2 font-semibold text-white transition-colors hover:bg-amber-800 dark:bg-amber-400 dark:text-slate-950"
              >
                Setup Guide
              </button>
            </div>
          )}

          {studioMode === "studio" ? (
            <>
              <div className="glass-card rounded-3xl p-4 shadow-glass dark:shadow-glass-dark sm:p-6">
                {/* Language Selector Bar */}
                <div className="flex flex-col gap-3 pb-3 md:flex-row md:items-end">
                  <LanguageSelector
                    label="Source Language"
                    value={sourceLanguage}
                    onChange={handleSourceLanguageChange}
                    allowAutoDetect
                    recentLanguages={recentLanguages}
                    detectedLanguageCode={directResult?.detectedSourceLanguage}
                  />

                  <button
                    type="button"
                    onClick={handleSwapLanguages}
                    title="Swap languages (Ctrl+Shift+S)"
                    aria-label="Swap languages"
                    className="mx-auto inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-brand-500/20 bg-gradient-to-br from-brand-500/10 via-violetglow-500/10 to-cyanglow-500/10 text-brand-600 shadow-sm transition-all duration-300 hover:rotate-180 hover:border-brand-500 hover:shadow-md dark:border-cyanglow-300/25 dark:text-cyanglow-300"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>

                  <LanguageSelector
                    label="Target Language"
                    value={targetLanguage}
                    onChange={handleTargetLanguageChange}
                    recentLanguages={recentLanguages}
                  />
                </div>

                {/* Recent Languages Quick-Select Strip */}
                {recentLanguages.length > 0 && (
                  <div className="no-scrollbar mb-4 flex items-center gap-2 overflow-x-auto pb-1">
                    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-slate-400">
                      <Clock className="h-3 w-3" />
                      Recent:
                    </span>
                    {recentLanguages.map((code) => {
                      const lang = findLanguageByCode(code);
                      if (!lang) return null;
                      const isActive = targetLanguage === code;
                      return (
                        <button
                          key={`chip-${code}`}
                          type="button"
                          onClick={() => handleTargetLanguageChange(code)}
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-all ${
                            isActive
                              ? "border-brand-500 bg-brand-500/15 text-brand-700 dark:border-cyanglow-300 dark:bg-cyanglow-400/15 dark:text-cyanglow-300"
                              : "border-slate-200/80 bg-white/70 text-slate-600 hover:border-brand-400 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                          }`}
                        >
                          <span className="font-mono text-[9px] opacity-70">{lang.flag}</span>
                          {lang.name.split(" (")[0]}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Dual Attractive Translation Cards */}
                <div className="grid gap-4 lg:grid-cols-2">
                  {/* ORIGINAL TEXT CARD */}
                  <div className="flex flex-col justify-between rounded-2xl border border-slate-200/85 bg-white/85 p-4 shadow-sm transition-all focus-within:border-blue-500/70 focus-within:ring-2 focus-within:ring-blue-500/15 dark:border-white/[0.09] dark:bg-[#060a16]/85">
                    <div>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Original Text
                          </span>
                          {directResult?.detectedSourceLanguage &&
                            sourceLanguage === AUTO_DETECT_CODE && (
                              <span className="rounded-full bg-brand-500/15 px-2.5 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-cyanglow-400/15 dark:text-cyanglow-300">
                                Detected: {getLanguageDisplayName(directResult.detectedSourceLanguage)}
                                {typeof directResult.detectionConfidence === "number" &&
                                  ` (${Math.round(directResult.detectionConfidence * 100)}%)`}
                              </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void handlePaste()}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                          >
                            <ClipboardPaste className="h-3.5 w-3.5" />
                            Paste
                          </button>
                          {sourceText && (
                            <button
                              type="button"
                              onClick={handleClear}
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-300 hover:text-rose-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Clear
                            </button>
                          )}
                        </div>
                      </div>

                      <textarea
                        ref={textareaRef}
                        value={sourceText}
                        onChange={(e) => setSourceText(e.target.value)}
                        onKeyDown={(e) => {
                          if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                            e.preventDefault();
                            void handleTranslate();
                          }
                        }}
                        dir={sourceMeta?.rtl ? "rtl" : "ltr"}
                        rows={7}
                        placeholder="Type, paste, or speak your text here... (Ctrl + Enter to translate)"
                        className="w-full resize-none bg-transparent text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                      />
                    </div>

                    {!sourceText && (
                      <div className="my-2 flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-medium text-slate-400">
                          Try sample:
                        </span>
                        {SAMPLE_PROMPTS.map((sample) => (
                          <button
                            key={sample.label}
                            type="button"
                            onClick={() => setSourceText(sample.text)}
                            className="rounded-lg border border-slate-200/80 bg-slate-50/90 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                          >
                            {sample.label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-white/10">
                      <MicInputControl
                        stt={stt}
                        sourceLanguage={sourceLanguage}
                        onToggle={() => void handleToggleMic()}
                      />

                      <div className="flex items-center gap-3">
                        {sourceText.trim() && tts.supported && (
                          <button
                            type="button"
                            onClick={() =>
                              tts.speak(
                                sourceText,
                                directResult?.detectedSourceLanguage ||
                                  (sourceLanguage === AUTO_DETECT_CODE ? "en" : sourceLanguage),
                                "source-read"
                              )
                            }
                            className="text-xs font-semibold text-slate-500 transition-colors hover:text-brand-600 dark:text-slate-400 dark:hover:text-cyanglow-300"
                          >
                            Listen Source
                          </button>
                        )}
                        <span
                          className={`font-mono text-xs ${
                            isOverLimit
                              ? "font-bold text-rose-500"
                              : "text-slate-400 dark:text-slate-500"
                          }`}
                        >
                          {charCount.toLocaleString()} / {MAX_TRANSLATE_CHARS.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* TRANSLATED OUTPUT CARD */}
                  <div className="flex flex-col justify-between rounded-2xl border border-blue-500/20 bg-gradient-to-br from-blue-50/80 via-white/90 to-cyan-50/60 p-4 shadow-sm dark:border-cyanglow-300/20 dark:from-[#0b132b]/90 dark:via-[#070b18]/95 dark:to-[#10102d]/90">
                    <div>
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-cyanglow-300">
                            Translated Output
                          </span>
                          {directResult && (
                            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                              {directResult.provider === "google" ? "Google Cloud" : "Azure"} ·{" "}
                              {directResult.latencyMs}ms
                            </span>
                          )}
                        </div>

                        {directResult && (
                          <div className="flex flex-wrap items-center gap-1">
                            <button
                              type="button"
                              onClick={handleStarCurrent}
                              title="Bookmark to favourites"
                              className="rounded-xl p-1.5 text-slate-500 transition-colors hover:bg-white hover:text-amber-500 dark:text-slate-300 dark:hover:bg-white/10"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  currentHistoryMatch?.starred
                                    ? "fill-amber-400 text-amber-400"
                                    : ""
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopy(directResult.translatedText)}
                              title="Copy translation (Ctrl+Shift+C)"
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                            >
                              {copiedOutput ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" />
                                  Copy
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleShare(
                                  directResult.translatedText,
                                  sourceText.trim(),
                                  directResult.detectedSourceLanguage || sourceLanguage,
                                  targetLanguage
                                )
                              }
                              title="Share translation"
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-cyanglow-400 hover:text-cyanglow-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                            >
                              <Share2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Share</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleDownloadTxt}
                              title="Download translation as TXT"
                              className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-white/85 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-violetglow-400 hover:text-violetglow-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                            >
                              <Download className="h-3.5 w-3.5" />
                              TXT
                            </button>
                          </div>
                        )}
                      </div>

                      {translating ? (
                        <div className="space-y-3 py-8">
                          <div className="flex items-center gap-2.5 text-xs font-semibold text-brand-600 dark:text-cyanglow-300">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Translating into {getLanguageDisplayName(targetLanguage)}...
                          </div>
                          <div className="loading-shimmer h-4 w-11/12 animate-shimmer rounded-lg" />
                          <div className="loading-shimmer h-4 w-4/5 animate-shimmer rounded-lg" />
                          <div className="loading-shimmer h-4 w-3/5 animate-shimmer rounded-lg" />
                        </div>
                      ) : translateError ? (
                        <div className="my-4 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100">
                          <div className="flex items-start gap-2.5">
                            <ServerCrash className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
                            <div className="flex-1">
                              <div className="font-bold">{translateError.message}</div>
                              {translateError.setupHint && (
                                <p className="mt-1 opacity-90">{translateError.setupHint}</p>
                              )}
                              {translateError.details && (
                                <p className="mt-1 font-mono text-[11px] opacity-80">
                                  Detail: {translateError.details}
                                </p>
                              )}
                              {(translateError.code.includes("UNAVAILABLE") ||
                                translateError.code.includes("AUTH")) && (
                                <button
                                  type="button"
                                  onClick={() => setSetupOpen(true)}
                                  className="mt-2.5 rounded-xl bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-700"
                                >
                                  Open API Setup Guide
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : directResult ? (
                        <div
                          dir={targetMeta?.rtl ? "rtl" : "ltr"}
                          className="min-h-[168px] whitespace-pre-wrap text-base font-medium leading-relaxed text-slate-900 dark:text-white"
                        >
                          {directResult.translatedText}
                        </div>
                      ) : (
                        <div className="flex min-h-[168px] flex-col items-center justify-center text-center">
                          <EmptyTranslationIllustration />
                          <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                            Your translated text will appear here
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                            Powered by real Google Cloud / Microsoft Translator APIs.
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 border-t border-slate-200/70 pt-3 dark:border-white/10">
                      <SpeechPlayerBar
                        text={directResult?.translatedText || ""}
                        pronunciationLang={pronunciationLang}
                        onPronunciationLangChange={setPronunciationLang}
                        tts={tts}
                        controlId="direct-output"
                      />
                    </div>
                  </div>
                </div>

                {/* Translate Action Bar */}
                <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={instantMode}
                        onChange={(e) => setInstantMode(e.target.checked)}
                        className="h-4 w-4 rounded accent-brand-600"
                      />
                      Auto-translate while typing
                    </label>
                    <button
                      type="button"
                      onClick={() => setShortcutsOpen(true)}
                      className="hidden items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-600 sm:inline-flex dark:text-slate-400 dark:hover:text-cyanglow-300"
                    >
                      <Keyboard className="h-3.5 w-3.5" />
                      Shortcuts
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={translating || !sourceText.trim() || isOverLimit}
                    onClick={() => void handleTranslate()}
                    className="btn-gradient inline-flex w-full items-center justify-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold text-white shadow-orb hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                  >
                    {translating ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Translating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4" />
                        Translate Now
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Optional AI Smart Studio */}
              <AiSmartPanel
                sourceText={sourceText}
                targetLanguage={targetLanguage}
                tone={tone}
                onToneChange={setTone}
                aiEnabled={aiEnabled}
                onToggleAiEnabled={setAiEnabled}
                aiResult={aiResult}
                aiLoading={aiLoading}
                aiError={aiError}
                aiConfigured={Boolean(health?.ai.configured)}
                onRunAiAssist={(overrideTone) => void runAiAssist({ overrideTone })}
                onApplyCorrectedSource={(corrected) => {
                  setSourceText(corrected);
                  void handleTranslate(corrected);
                }}
                onCopyText={(txt, lbl) => void handleCopy(txt, lbl)}
                onOpenSetup={() => setSetupOpen(true)}
                tts={tts}
              />
            </>
          ) : (
            <VoiceChatMode
              sourceLanguage={sourceLanguage}
              targetLanguage={targetLanguage}
              onSourceLanguageChange={handleSourceLanguageChange}
              onTargetLanguageChange={handleTargetLanguageChange}
              onSwapLanguages={handleSwapLanguages}
              tts={tts}
              onNotify={notify}
            />
          )}
        </section>

        {/* TRANSLATION HISTORY & FAVOURITES */}
        <HistoryPanel
          entries={history}
          onToggleStar={(id) =>
            persistHistory(
              history.map((item) =>
                item.id === id ? { ...item, starred: !item.starred } : item
              )
            )
          }
          onDelete={(id) => {
            persistHistory(history.filter((item) => item.id !== id));
            notify("success", "Removed history item.");
          }}
          onRequestClearAll={() => setConfirmClearOpen(true)}
          onRestore={(entry) => {
            setSourceLanguage(entry.sourceLanguage);
            setTargetLanguage(entry.targetLanguage);
            setSourceText(entry.sourceText);
            setStudioMode("studio");
            scrollToSection("translate");
            notify("success", "Restored translation into dashboard.");
          }}
          onCopy={(txt) => void handleCopy(txt)}
          onShare={(entry) =>
            void handleShare(
              entry.translatedText,
              entry.sourceText,
              entry.detectedSourceLanguage || entry.sourceLanguage,
              entry.targetLanguage
            )
          }
        />
      </main>

      {/* ADDITIONAL WEBSITE SECTIONS & FOOTER */}
      <LandingSections
        onSelectTargetLanguage={(code) => {
          handleTargetLanguageChange(code);
          setStudioMode("studio");
          scrollToSection("translate");
          notify("success", `Target language set to ${getLanguageDisplayName(code)}.`);
        }}
        onJumpToTranslate={() => scrollToSection("translate")}
        onNotify={notify}
      />

      {/* Mobile Floating Bottom Navigation with Raised Mic FAB */}
      <MobileBottomNav
        active={mobileNavActive}
        isListening={stt.isListening}
        onSelect={handleMobileNavSelect}
        onMicPress={() => void handleToggleMic()}
      />

      {/* Modals */}
      <SetupModal
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        health={health}
        onRefreshHealth={() => {
          void refreshHealth();
          notify("success", "Checked provider configuration status.");
        }}
      />

      <ShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />

      <ConfirmModal
        open={confirmClearOpen}
        title="Clear all translation history?"
        description="This will permanently delete all saved translations and favourites from your local browser storage. This action cannot be undone."
        confirmLabel="Yes, Clear All"
        onCancel={() => setConfirmClearOpen(false)}
        onConfirm={() => {
          persistHistory([]);
          setConfirmClearOpen(false);
          notify("success", "Translation history cleared.");
        }}
      />

      {/* Toast Notifications */}
      <div className="pointer-events-none fixed right-4 top-20 z-50 flex max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex animate-slide-up items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl backdrop-blur-xl ${
              toast.type === "success"
                ? "border-emerald-300/80 bg-white/95 text-emerald-800 dark:border-emerald-500/30 dark:bg-[#06111c]/95 dark:text-emerald-200"
                : "border-rose-300/80 bg-white/95 text-rose-800 dark:border-rose-500/30 dark:bg-[#190a18]/95 dark:text-rose-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
            )}
            <span className="flex-1">{toast.text}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

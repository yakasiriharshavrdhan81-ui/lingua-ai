"use client";

import {
  ArrowLeftRight,
  ChevronDown,
  Download,
  Github,
  Globe2,
  History,
  Keyboard,
  Languages,
  Linkedin,
  Lock,
  Mail,
  MessageSquare,
  Mic,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Twitter,
  Volume2,
  Youtube,
  Zap,
} from "lucide-react";
import { useMemo, useState } from "react";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";
import { WorldMapDots } from "./Illustrations";

interface LandingSectionsProps {
  onSelectTargetLanguage: (code: string) => void;
  onJumpToTranslate: () => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

const FEATURES = [
  {
    icon: Sparkles,
    title: "Automatic Detection",
    desc: "Instantly identify source languages without manual selection via neural detection.",
    accent: "from-brand-500 to-violetglow-500",
  },
  {
    icon: Mic,
    title: "Live Voice Input",
    desc: "Speak naturally using browser speech recognition and watch text transcribe in real time.",
    accent: "from-cyanglow-500 to-brand-500",
  },
  {
    icon: Volume2,
    title: "Natural Text-to-Speech",
    desc: "Listen to both original and translated text with adjustable speed and pronunciation.",
    accent: "from-violetglow-500 to-pink-500",
  },
  {
    icon: ArrowLeftRight,
    title: "One-Tap Language Swap",
    desc: "Reverse source and target languages along with your text instantly for two-way chats.",
    accent: "from-brand-500 to-cyanglow-400",
  },
  {
    icon: Star,
    title: "History & Favourites",
    desc: "Automatic local history with bookmarking, search, and safe clear confirmation.",
    accent: "from-amber-400 to-orange-500",
  },
  {
    icon: Download,
    title: "Export & Share",
    desc: "Copy in one click, download formatted TXT exports, or share via your device sheet.",
    accent: "from-emerald-400 to-cyanglow-500",
  },
  {
    icon: Keyboard,
    title: "Keyboard Shortcuts",
    desc: "Fly through translations with Ctrl+Enter, Ctrl+Shift+S, Ctrl+Shift+C, and more.",
    accent: "from-indigo-500 to-violetglow-500",
  },
  {
    icon: ShieldCheck,
    title: "Secure Backend API",
    desc: "All API keys remain encrypted in server environment variables — never exposed to browsers.",
    accent: "from-brand-600 to-emerald-500",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Enter or Speak Text",
    desc: "Type, paste from clipboard, or tap the glowing microphone button to dictate in any language.",
  },
  {
    step: "02",
    title: "Auto-Detect or Pick Language",
    desc: "Let LinguaAI identify the source language automatically or pick from 36+ global and Indian languages.",
  },
  {
    step: "03",
    title: "Secure Real-Time Translation",
    desc: "Your request is sent securely through our backend API to Google Cloud Translation or Microsoft Translator.",
  },
  {
    step: "04",
    title: "Listen, Save & Share",
    desc: "Play natural audio, bookmark favourites, export as TXT, or share straight to your favorite apps.",
  },
];

const FAQS = [
  {
    q: "Does LinguaAI use real translation APIs or fake/hardcoded data?",
    a: "LinguaAI strictly integrates with real production translation providers (Google Cloud Translation API v2 and Microsoft Azure Translator). There are zero fake or mock translations anywhere in the app.",
  },
  {
    q: "Are my API keys safe from being exposed in the browser?",
    a: "Yes. All API credentials live exclusively inside server-side environment variables (.env.local) and are only read by Next.js backend API routes (/api/translate and /api/ai-assist). The frontend never sees your keys.",
  },
  {
    q: "Where is my translation history stored?",
    a: "Your history, favourites, and recent languages are saved locally in your browser's localStorage so your translations stay private on your device. You can delete individual items or clear everything at any time with confirmation.",
  },
  {
    q: "Which browsers support Voice Input and Text-to-Speech?",
    a: "Speech-to-Text works best in Google Chrome, Microsoft Edge, and Safari. Text-to-Speech works across all modern desktop and mobile browsers using built-in Web Speech Synthesis voices.",
  },
  {
    q: "Does LinguaAI work well on smartphones?",
    a: "Yes! LinguaAI is designed mobile-first with a floating bottom navigation bar, a raised central microphone FAB, large touch-friendly controls, and PWA manifest support so it feels like a native mobile app.",
  },
  {
    q: "Can I add Indian languages like Telugu, Hindi, Tamil, and Kannada?",
    a: "Absolutely. All major Indian languages—Telugu, Hindi, Tamil, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, and Urdu—are built right in alongside major international languages.",
  },
];

export function LandingSections({
  onSelectTargetLanguage,
  onJumpToTranslate,
  onNotify,
}: LandingSectionsProps) {
  const [langSearch, setLangSearch] = useState("");
  const [langFilter, setLangFilter] = useState<"all" | "popular" | "indic">("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const indicCodes = useMemo(
    () => new Set(["te", "hi", "ta", "kn", "ml", "bn", "mr", "gu", "pa", "ur"]),
    []
  );

  const filteredLanguages = useMemo(() => {
    const q = langSearch.trim().toLowerCase();
    return SUPPORTED_LANGUAGES.filter((lang) => {
      if (langFilter === "popular" && !lang.popular) return false;
      if (langFilter === "indic" && !indicCodes.has(lang.code)) return false;
      if (!q) return true;
      return (
        lang.name.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
      );
    });
  }, [langSearch, langFilter, indicCodes]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      onNotify("error", "Please fill out your name, email, and message.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      onNotify("error", "Please enter a valid email address.");
      return;
    }
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
    onNotify("success", "Thank you! Your message has been received.");
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* FEATURES SECTION */}
      <section id="features" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 dark:border-cyanglow-300/20 dark:bg-cyanglow-400/10 dark:text-cyanglow-300">
            <Zap className="h-3.5 w-3.5" />
            Powerful Capabilities
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Everything you need to <span className="text-gradient">translate smarter</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Designed like a flagship AI platform for travelers, students, developers, and global teams.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="glass-card group rounded-3xl p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand-400/50 hover:shadow-glass dark:hover:border-cyanglow-300/40 dark:hover:shadow-glass-dark"
              >
                <div
                  className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${feat.accent} text-white shadow-md transition-transform group-hover:scale-105`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SUPPORTED LANGUAGES SECTION */}
      <section id="languages" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass-card rounded-3xl p-6 shadow-glass dark:shadow-glass-dark sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violetglow-500/25 bg-violetglow-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violetglow-600 dark:text-violetglow-400">
                <Globe2 className="h-3.5 w-3.5" />
                Global Coverage
              </span>
              <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                36+ Supported Languages
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
                Click any language card below to immediately select it as your translation target.
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={langSearch}
                  onChange={(e) => setLangSearch(e.target.value)}
                  placeholder="Search languages..."
                  className="w-full rounded-2xl border border-slate-200/90 bg-white/85 py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none sm:w-56 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </div>
              <div className="inline-flex rounded-2xl bg-slate-100/90 p-1 dark:bg-white/5">
                {(
                  [
                    { id: "all", label: "All" },
                    { id: "popular", label: "Popular" },
                    { id: "indic", label: "Indian" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setLangFilter(tab.id)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                      langFilter === tab.id
                        ? "bg-white text-brand-700 shadow-sm dark:bg-brand-600 dark:text-white"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Global Reach Map Graphic */}
          <div className="relative mt-6 overflow-hidden rounded-2xl border border-slate-200/70 bg-gradient-to-br from-blue-50/60 via-white/70 to-cyan-50/50 px-4 py-3 dark:border-white/[0.07] dark:bg-gradient-to-br dark:from-[#050914] dark:via-[#070d1f] dark:to-[#040812]">
            <div className="grid items-center gap-4 md:grid-cols-12">
              <div className="space-y-1 md:col-span-4">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyanglow-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyanglow-400" />
                  Live Global Network
                </div>
                <p className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Connecting scripts across 5 continents
                </p>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Seamless neural coverage for Latin, Devanagari, Telugu, Tamil, Kanji, Hangul, Cyrillic, and right-to-left Arabic &amp; Urdu scripts.
                </p>
              </div>
              <div className="h-36 w-full md:col-span-8 md:h-44">
                <WorldMapDots />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredLanguages.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => onSelectTargetLanguage(lang.code)}
                className="group flex flex-col items-start rounded-2xl border border-slate-200/80 bg-white/75 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50/70 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-cyanglow-300/50 dark:hover:bg-brand-500/15"
              >
                <div className="flex w-full items-center justify-between gap-1">
                  <span className="inline-flex h-6 items-center justify-center rounded-md bg-gradient-to-br from-brand-500/15 to-cyanglow-500/15 px-1.5 font-mono text-[10px] font-bold text-brand-700 dark:text-cyanglow-300">
                    {lang.flag}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">{lang.code}</span>
                </div>
                <div className="mt-2 truncate text-sm font-bold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-cyanglow-300">
                  {lang.name.split(" (")[0]}
                </div>
                <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {lang.nativeName}
                </div>
              </button>
            ))}
          </div>

          {filteredLanguages.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No languages match &ldquo;{langSearch}&rdquo;.
            </p>
          )}
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyanglow-500/30 bg-cyanglow-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-cyanglow-600 dark:text-cyanglow-300">
            Simple Workflow
          </span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            How LinguaAI Works
          </h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="glass-card relative overflow-hidden rounded-3xl p-6 transition-all hover:border-brand-400/50 dark:hover:border-cyanglow-300/40"
            >
              <span className="text-gradient font-display text-4xl font-extrabold opacity-90">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT US SECTION */}
      <section id="about" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="glass-card grid items-center gap-8 rounded-3xl p-6 shadow-glass dark:shadow-glass-dark sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-500/20 bg-brand-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-cyanglow-300">
              About LinguaAI
            </span>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
              Breaking language barriers with{" "}
              <span className="text-gradient">privacy & precision</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              LinguaAI was crafted to make global communication effortless, fast, and accessible
              on every screen size. By combining a crisp glassmorphic interface with strictly
              server-side neural translation APIs, we ensure accurate results across both
              international and Indian languages while protecting your API credentials and
              personal history.
            </p>
            <button
              type="button"
              onClick={onJumpToTranslate}
              className="btn-gradient mt-6 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-orb"
            >
              Try the Translator
              <Languages className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
              <Lock className="h-5 w-5 text-brand-600 dark:text-cyanglow-300" />
              <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                Zero Key Exposure
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Credentials stay strictly on the server inside environment variables.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
              <History className="h-5 w-5 text-violetglow-600 dark:text-violetglow-400" />
              <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                Local-First Data
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                History and favourites stay in your own browser storage under your control.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
              <Zap className="h-5 w-5 text-cyanglow-600 dark:text-cyanglow-300" />
              <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                Authentic Engines
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Powered by Google Cloud Translation API and Microsoft Azure Translator.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-white/5">
              <Globe2 className="h-5 w-5 text-emerald-500" />
              <div className="mt-2 font-display text-sm font-bold text-slate-900 dark:text-white">
                Cross-Device UX
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Fluid responsive website plus mobile bottom nav and voice FAB.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ & CONTACT SECTION */}
      <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-12">
        {/* FAQ */}
        <div id="faq" className="glass-card rounded-3xl p-6 shadow-glass dark:shadow-glass-dark lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violetglow-500/25 bg-violetglow-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violetglow-600 dark:text-violetglow-400">
            <MessageSquare className="h-3.5 w-3.5" />
            FAQ
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>

          <div className="mt-5 space-y-2.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/75 transition-colors dark:border-white/10 dark:bg-white/5"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        isOpen ? "rotate-180 text-brand-500 dark:text-cyanglow-300" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200/60 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* CONTACT US */}
        <div id="contact" className="glass-card rounded-3xl p-6 shadow-glass dark:shadow-glass-dark lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyanglow-500/30 bg-cyanglow-500/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyanglow-600 dark:text-cyanglow-300">
            <Mail className="h-3.5 w-3.5" />
            Contact Us
          </span>
          <h2 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            Get in Touch
          </h2>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
            Have feedback, feature ideas, or language requests? Send us a message.
          </p>

          <form onSubmit={handleContactSubmit} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSent(false);
                }}
                placeholder="Alex Johnson"
                className="w-full rounded-xl border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSent(false);
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setSent(false);
                }}
                placeholder="Tell us how we can make LinguaAI even better..."
                className="w-full resize-none rounded-xl border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="btn-gradient inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold text-white shadow-orb"
            >
              <Send className="h-4 w-4" />
              {sent ? "Message Sent!" : "Send Message"}
            </button>

            {sent && (
              <p className="text-center text-xs font-medium text-emerald-600 dark:text-emerald-400">
                Thanks for reaching out! Note: this form runs locally in demo mode.
              </p>
            )}
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-slate-200/70 bg-white/60 pb-24 pt-12 backdrop-blur-xl md:pb-10 dark:border-white/[0.07] dark:bg-[#03050c]/90">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl orb-gradient text-white shadow-orb">
                  <Languages className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                    Lingua<span className="text-brand-600 dark:text-cyanglow-300">AI</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Break Language Barriers
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Every Language. One Platform. Real-time neural translation with live
                voice input, text-to-speech, and privacy-first architecture.
              </p>
              <div className="flex items-center gap-2 pt-1">
                {[
                  { Icon: Twitter, label: "Twitter / X", href: "#contact" },
                  { Icon: Github, label: "GitHub", href: "#contact" },
                  { Icon: Linkedin, label: "LinkedIn", href: "#contact" },
                  { Icon: Youtube, label: "YouTube", href: "#contact" },
                ].map(({ Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 transition-all hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-cyanglow-300/50 dark:hover:text-cyanglow-300"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Platform
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li><a href="#home" className="hover:text-brand-600 dark:hover:text-cyanglow-300">Home</a></li>
                <li><a href="#translate" className="hover:text-brand-600 dark:hover:text-cyanglow-300">Translator Studio</a></li>
                <li><a href="#features" className="hover:text-brand-600 dark:hover:text-cyanglow-300">Features</a></li>
                <li><a href="#languages" className="hover:text-brand-600 dark:hover:text-cyanglow-300">Supported Languages</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Resources
              </h4>
              <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-400">
                <li><a href="#how-it-works" className="hover:text-brand-600 dark:hover:text-cyanglow-300">How It Works</a></li>
                <li><a href="#history" className="hover:text-brand-600 dark:hover:text-cyanglow-300">Translation History</a></li>
                <li><a href="#about" className="hover:text-brand-600 dark:hover:text-cyanglow-300">About Us</a></li>
                <li><a href="#faq" className="hover:text-brand-600 dark:hover:text-cyanglow-300">FAQ & Support</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                Quick Translate
              </h4>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["te", "hi", "ta", "es", "fr", "de", "ja", "ar"].map((code) => {
                  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === code);
                  if (!lang) return null;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onSelectTargetLanguage(code)}
                      className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-cyanglow-300/50 dark:hover:text-cyanglow-300"
                    >
                      {lang.name.split(" (")[0]}
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                <Share2 className="h-3.5 w-3.5" />
                Works seamlessly on mobile & desktop
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 sm:flex-row dark:border-white/10 dark:text-slate-400">
            <p>© {new Date().getFullYear()} LinguaAI – Break Language Barriers. All rights reserved.</p>
            <p>Built with Next.js, Tailwind CSS & real Neural Translation APIs.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

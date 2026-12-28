"use client";

import { Globe2, History, Home, Languages, Mic } from "lucide-react";

export type MobileNavSection = "home" | "translate" | "history" | "languages";

interface MobileBottomNavProps {
  active: MobileNavSection;
  isListening: boolean;
  onSelect: (section: MobileNavSection) => void;
  onMicPress: () => void;
}

export function MobileBottomNav({
  active,
  isListening,
  onSelect,
  onMicPress,
}: MobileBottomNavProps) {
  const itemClass = (isActive: boolean) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-semibold transition-colors ${
      isActive
        ? "text-brand-600 dark:text-cyanglow-300"
        : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
    }`;

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md md:hidden"
    >
      <div className="glass-card-strong relative flex items-center justify-between rounded-3xl px-2 py-1.5 shadow-2xl">
        <button
          type="button"
          onClick={() => onSelect("home")}
          className={itemClass(active === "home")}
        >
          <Home className="h-5 w-5" />
          Home
        </button>

        <button
          type="button"
          onClick={() => onSelect("translate")}
          className={itemClass(active === "translate")}
        >
          <Languages className="h-5 w-5" />
          Translate
        </button>

        {/* Central Raised Glowing Microphone FAB (inspired by uploaded mobile designs) */}
        <div className="relative -mt-8 flex w-16 shrink-0 justify-center">
          <button
            type="button"
            onClick={onMicPress}
            aria-label={isListening ? "Stop voice input" : "Start voice translation"}
            className={`flex h-14 w-14 items-center justify-center rounded-full text-white shadow-fab transition-transform active:scale-95 ${
              isListening
                ? "animate-pulse bg-gradient-to-br from-rose-500 to-pink-600 ring-4 ring-rose-400/30"
                : "orb-gradient ring-4 ring-white/80 dark:ring-[#060914]"
            }`}
          >
            <Mic className="h-6 w-6" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect("history")}
          className={itemClass(active === "history")}
        >
          <History className="h-5 w-5" />
          Saved
        </button>

        <button
          type="button"
          onClick={() => onSelect("languages")}
          className={itemClass(active === "languages")}
        >
          <Globe2 className="h-5 w-5" />
          Languages
        </button>
      </div>
    </nav>
  );
}

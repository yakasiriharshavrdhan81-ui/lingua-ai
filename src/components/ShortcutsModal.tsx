"use client";

import { Keyboard, X } from "lucide-react";

interface ShortcutsModalProps {
  open: boolean;
  onClose: () => void;
}

const SHORTCUTS = [
  { keys: ["Ctrl", "Enter"], desc: "Translate input text immediately" },
  { keys: ["Ctrl", "Shift", "S"], desc: "Swap source and target languages" },
  { keys: ["Ctrl", "Shift", "C"], desc: "Copy translated output to clipboard" },
  { keys: ["Ctrl", "Shift", "M"], desc: "Toggle voice microphone input" },
  { keys: ["Ctrl", "K"], desc: "Focus the translation input box" },
  { keys: ["Esc"], desc: "Close active modal or dialog" },
];

export function ShortcutsModal({ open, onClose }: ShortcutsModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-modal-title"
    >
      <div className="glass-card-strong relative w-full max-w-md animate-slide-up rounded-3xl p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 via-violetglow-500 to-cyanglow-500 text-white shadow-md">
              <Keyboard className="h-5 w-5" />
            </div>
            <div>
              <h3
                id="shortcuts-modal-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white"
              >
                Keyboard Shortcuts
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Use Cmd instead of Ctrl on macOS
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          {SHORTCUTS.map((item) => (
            <div
              key={item.desc}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/60 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/5"
            >
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                {item.desc}
              </span>
              <div className="flex shrink-0 items-center gap-1">
                {item.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded-lg border border-slate-300/80 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700 shadow-sm dark:border-white/20 dark:bg-white/10 dark:text-slate-100"
                  >
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="btn-gradient mt-5 w-full rounded-xl py-2.5 text-xs font-bold text-white shadow-md"
        >
          Got It
        </button>
      </div>
    </div>
  );
}

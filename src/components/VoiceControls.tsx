"use client";

import {
  Mic,
  MicOff,
  Pause,
  Play,
  Square,
  Volume2,
  AlertCircle,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AUTO_DETECT_CODE,
  findLanguageByCode,
  SUPPORTED_LANGUAGES,
} from "@/lib/languages";

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export interface UseSpeechToTextReturn {
  supported: boolean;
  isListening: boolean;
  interimTranscript: string;
  permissionState: "unknown" | "granted" | "denied";
  error: string | null;
  speechLang: string;
  setSpeechLang: (lang: string) => void;
  startListening: (onTranscript: (finalText: string) => void) => Promise<void>;
  stopListening: () => void;
  clearError: () => void;
}

export function useSpeechToText(sourceLanguage: string): UseSpeechToTextReturn {
  const [supported, setSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [permissionState, setPermissionState] = useState<"unknown" | "granted" | "denied">(
    "unknown"
  );
  const [error, setError] = useState<string | null>(null);
  const [manualSpeechLang, setManualSpeechLang] = useState<string>("en-US");

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const callbackRef = useRef<((text: string) => void) | null>(null);

  useEffect(() => {
    setSupported(Boolean(getSpeechRecognitionCtor()));
  }, []);

  const derivedSpeechLang = useMemo(() => {
    if (sourceLanguage === AUTO_DETECT_CODE) return manualSpeechLang;
    return findLanguageByCode(sourceLanguage)?.speechCode ?? manualSpeechLang;
  }, [sourceLanguage, manualSpeechLang]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
    setIsListening(false);
    setInterimTranscript("");
  }, []);

  const startListening = useCallback(
    async (onTranscript: (finalText: string) => void) => {
      setError(null);
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) {
        setError(
          "Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari."
        );
        return;
      }

      // Explicitly request microphone access first so user gets a clear permission prompt
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          stream.getTracks().forEach((track) => track.stop());
          setPermissionState("granted");
        } catch {
          setPermissionState("denied");
          setError(
            "Microphone access was denied. Please allow microphone permission in your browser settings and try again."
          );
          return;
        }
      }

      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }

      callbackRef.current = onTranscript;
      const recognition = new Ctor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = derivedSpeechLang;

      recognition.onresult = (event) => {
        let interim = "";
        let finalChunk = "";

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? "";
          if (result.isFinal) {
            finalChunk += (finalChunk ? " " : "") + text.trim();
          } else {
            interim += text;
          }
        }

        setInterimTranscript(interim.trim());
        if (finalChunk && callbackRef.current) {
          callbackRef.current(finalChunk);
        }
      };

      recognition.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setPermissionState("denied");
          setError(
            "Microphone permission is blocked. Enable microphone access in your browser site settings."
          );
        } else if (event.error === "no-speech") {
          setError("No speech detected. Please speak clearly into your microphone.");
        } else if (event.error !== "aborted") {
          setError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
        setInterimTranscript("");
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript("");
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        setIsListening(true);
      } catch {
        setError("Could not start microphone capture. Please try again.");
        setIsListening(false);
      }
    },
    [derivedSpeechLang]
  );

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // ignore
      }
    };
  }, []);

  return {
    supported,
    isListening,
    interimTranscript,
    permissionState,
    error,
    speechLang: derivedSpeechLang,
    setSpeechLang: setManualSpeechLang,
    startListening,
    stopListening,
    clearError: () => setError(null),
  };
}

export interface UseTextToSpeechReturn {
  supported: boolean;
  status: "idle" | "playing" | "paused";
  activeId: string | null;
  rate: number;
  setRate: (rate: number) => void;
  speak: (text: string, langCode: string, id?: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
}

export function useTextToSpeech(): UseTextToSpeechReturn {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [rate, setRate] = useState(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setSupported(true);

    const loadVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setActiveId(null);
  }, []);

  const pause = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      setStatus("paused");
    }
  }, []);

  const resume = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setStatus("playing");
    }
  }, []);

  const speak = useCallback(
    (text: string, langCode: string, id = "default") => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const trimmed = text.trim();
      if (!trimmed) return;

      window.speechSynthesis.cancel();

      const langMeta = findLanguageByCode(langCode);
      const bcp47 = langMeta?.speechCode || langCode || "en-US";
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = bcp47;
      utterance.rate = rate;

      const exactVoice = voices.find(
        (v) => v.lang.toLowerCase() === bcp47.toLowerCase()
      );
      const prefixVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(bcp47.split("-")[0].toLowerCase())
      );
      if (exactVoice || prefixVoice) {
        utterance.voice = exactVoice ?? prefixVoice ?? null;
      }

      utterance.onstart = () => {
        setStatus("playing");
        setActiveId(id);
      };
      utterance.onpause = () => setStatus("paused");
      utterance.onresume = () => setStatus("playing");
      utterance.onend = () => {
        setStatus("idle");
        setActiveId(null);
      };
      utterance.onerror = () => {
        setStatus("idle");
        setActiveId(null);
      };

      setActiveId(id);
      setStatus("playing");
      window.speechSynthesis.speak(utterance);
    },
    [rate, voices]
  );

  return {
    supported,
    status,
    activeId,
    rate,
    setRate,
    speak,
    pause,
    resume,
    stop,
  };
}

interface SpeechControlsBarProps {
  text: string;
  pronunciationLang: string;
  onPronunciationLangChange: (code: string) => void;
  tts: UseTextToSpeechReturn;
  controlId: string;
}

export function SpeechPlayerBar({
  text,
  pronunciationLang,
  onPronunciationLangChange,
  tts,
  controlId,
}: SpeechControlsBarProps) {
  const isThisActive = tts.activeId === controlId && tts.status !== "idle";
  const isPlaying = tts.activeId === controlId && tts.status === "playing";
  const isPaused = tts.activeId === controlId && tts.status === "paused";

  if (!tts.supported) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-50/90 p-1 dark:border-white/10 dark:bg-white/5">
        {!isThisActive ? (
          <button
            type="button"
            disabled={!text.trim()}
            onClick={() => tts.speak(text, pronunciationLang, controlId)}
            title="Listen to pronunciation"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-brand-700 transition-colors hover:bg-brand-500/10 disabled:cursor-not-allowed disabled:opacity-40 dark:text-brand-200 dark:hover:bg-brand-400/15"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Listen
          </button>
        ) : (
          <>
            {isPlaying ? (
              <button
                type="button"
                onClick={tts.pause}
                title="Pause audio"
                className="inline-flex items-center gap-1 rounded-lg bg-brand-500/15 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-brand-200"
              >
                <Pause className="h-3.5 w-3.5" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={isPaused ? tts.resume : () => tts.speak(text, pronunciationLang, controlId)}
                title="Resume audio"
                className="inline-flex items-center gap-1 rounded-lg bg-brand-500/15 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:text-brand-200"
              >
                <Play className="h-3.5 w-3.5" />
                Resume
              </button>
            )}
            <button
              type="button"
              onClick={tts.stop}
              title="Stop audio"
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:bg-white/10"
            >
              <Square className="h-3 w-3" />
              Stop
            </button>
          </>
        )}
      </div>

      <select
        aria-label="Pronunciation language"
        value={pronunciationLang}
        onChange={(e) => onPronunciationLangChange(e.target.value)}
        className="rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-[#070c1a] dark:text-slate-200"
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            Voice: {lang.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Speech speed"
        value={tts.rate}
        onChange={(e) => tts.setRate(Number(e.target.value))}
        className="rounded-xl border border-slate-200/80 bg-white/80 px-2 py-1.5 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-[#070c1a] dark:text-slate-200"
      >
        <option value={0.8}>0.8x</option>
        <option value={1}>1.0x</option>
        <option value={1.2}>1.2x</option>
      </select>
    </div>
  );
}

interface MicInputControlProps {
  stt: UseSpeechToTextReturn;
  sourceLanguage: string;
  onToggle: () => void;
}

export function MicInputControl({ stt, sourceLanguage, onToggle }: MicInputControlProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={onToggle}
        title={stt.isListening ? "Stop voice input" : "Speak to translate (uses microphone)"}
        className={`inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
          stt.isListening
            ? "animate-pulse bg-rose-500 text-white shadow-lg shadow-rose-500/30"
            : "border border-slate-200/80 bg-white/85 text-slate-700 hover:border-brand-400 hover:text-brand-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-brand-400/60"
        }`}
      >
        {stt.isListening ? (
          <>
            <MicOff className="h-3.5 w-3.5" />
            Stop Listening
          </>
        ) : (
          <>
            <Mic className="h-3.5 w-3.5 text-brand-500 dark:text-brand-300" />
            Voice Input
          </>
        )}
      </button>

      {sourceLanguage === AUTO_DETECT_CODE && (
        <select
          aria-label="Microphone recognition language"
          value={stt.speechLang}
          onChange={(e) => stt.setSpeechLang(e.target.value)}
          className="rounded-xl border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-600 focus:border-brand-500 focus:outline-none dark:border-white/10 dark:bg-[#070c1a] dark:text-slate-300"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.speechCode}>
              Mic: {lang.name}
            </option>
          ))}
        </select>
      )}

      {stt.isListening && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-600 dark:text-brand-300">
          <span className="flex h-3 items-center gap-0.5">
            <span className="h-3 w-0.5 animate-wave-bar rounded-full bg-brand-500" />
            <span
              className="h-3 w-0.5 animate-wave-bar rounded-full bg-violetglow-500"
              style={{ animationDelay: "0.15s" }}
            />
            <span
              className="h-3 w-0.5 animate-wave-bar rounded-full bg-brand-400"
              style={{ animationDelay: "0.3s" }}
            />
          </span>
          {stt.interimTranscript || "Listening..."}
        </span>
      )}

      {stt.error && (
        <div className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{stt.error}</span>
        </div>
      )}
    </div>
  );
}

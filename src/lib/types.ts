export type ToneOption = "professional" | "casual" | "formal" | "friendly" | "academic";

export type AiFeatureKey =
  | "smart_translation"
  | "grammar"
  | "alternatives"
  | "explain"
  | "simplify"
  | "transliteration"
  | "vocabulary";

export interface DirectTranslationResponse {
  translatedText: string;
  detectedSourceLanguage?: string;
  detectionConfidence?: number;
  sourceLanguage: string;
  targetLanguage: string;
  provider: "google" | "azure";
  characterCount: number;
  latencyMs: number;
}

export interface AlternativeTranslation {
  text: string;
  nuance: string;
}

export interface VocabularyItem {
  word: string;
  transliteration?: string;
  partOfSpeech: string;
  meaning: string;
  exampleSource: string;
  exampleTranslation: string;
}

export interface AiAssistResponse {
  provider: string;
  model: string;
  tone: ToneOption;
  smartTranslation: string;
  grammarCorrection?: {
    correctedSource: string;
    hasChanges: boolean;
    notes: string[];
  };
  alternatives: AlternativeTranslation[];
  explanation?: {
    summary: string;
    culturalNotes: string[];
    grammarBreakdown: string[];
  };
  simplification?: {
    simplifiedSource: string;
    simplifiedTranslation: string;
  };
  transliteration?: {
    sourceTransliteration?: string;
    targetTransliteration?: string;
  };
  vocabulary: VocabularyItem[];
  latencyMs: number;
}

export interface ProviderHealthResponse {
  translation: {
    configured: boolean;
    provider: "google" | "azure" | null;
    label: string;
  };
  ai: {
    configured: boolean;
    provider: string | null;
    model: string | null;
    label: string;
  };
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  setupHint?: string;
  details?: string;
}

export interface HistoryEntry {
  id: string;
  createdAt: string;
  sourceText: string;
  translatedText: string;
  sourceLanguage: string;
  detectedSourceLanguage?: string;
  targetLanguage: string;
  provider: string;
  starred?: boolean;
  smartTranslation?: string;
  tone?: ToneOption;
}

export interface VoiceChatTurn {
  id: string;
  role: "speaker" | "translated";
  originalText: string;
  translatedText: string;
  sourceLanguage: string;
  targetLanguage: string;
  timestamp: string;
  viaVoice: boolean;
}

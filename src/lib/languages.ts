export interface LanguageOption {
  code: string;
  azureCode?: string;
  name: string;
  nativeName: string;
  speechCode: string;
  flag: string;
  popular?: boolean;
  rtl?: boolean;
}

export const AUTO_DETECT_CODE = "auto";

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: "en", name: "English", nativeName: "English", speechCode: "en-US", flag: "US", popular: true },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", speechCode: "te-IN", flag: "IN", popular: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", speechCode: "hi-IN", flag: "IN", popular: true },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", speechCode: "ta-IN", flag: "IN", popular: true },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", speechCode: "kn-IN", flag: "IN", popular: true },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", speechCode: "ml-IN", flag: "IN", popular: true },
  { code: "es", name: "Spanish", nativeName: "Español", speechCode: "es-ES", flag: "ES", popular: true },
  { code: "fr", name: "French", nativeName: "Français", speechCode: "fr-FR", flag: "FR", popular: true },
  { code: "de", name: "German", nativeName: "Deutsch", speechCode: "de-DE", flag: "DE", popular: true },
  { code: "ja", name: "Japanese", nativeName: "日本語", speechCode: "ja-JP", flag: "JP", popular: true },
  { code: "ko", name: "Korean", nativeName: "한국어", speechCode: "ko-KR", flag: "KR", popular: true },
  { code: "zh-CN", azureCode: "zh-Hans", name: "Chinese (Simplified)", nativeName: "简体中文", speechCode: "zh-CN", flag: "CN", popular: true },
  { code: "zh-TW", azureCode: "zh-Hant", name: "Chinese (Traditional)", nativeName: "繁體中文", speechCode: "zh-TW", flag: "TW" },
  { code: "ar", name: "Arabic", nativeName: "العربية", speechCode: "ar-SA", flag: "SA", popular: true, rtl: true },
  { code: "pt", name: "Portuguese", nativeName: "Português", speechCode: "pt-BR", flag: "BR", popular: true },
  { code: "it", name: "Italian", nativeName: "Italiano", speechCode: "it-IT", flag: "IT" },
  { code: "ru", name: "Russian", nativeName: "Русский", speechCode: "ru-RU", flag: "RU" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", speechCode: "nl-NL", flag: "NL" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", speechCode: "tr-TR", flag: "TR" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", speechCode: "bn-IN", flag: "IN" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", speechCode: "mr-IN", flag: "IN" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", speechCode: "gu-IN", flag: "IN" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", speechCode: "pa-IN", flag: "IN" },
  { code: "ur", name: "Urdu", nativeName: "اردو", speechCode: "ur-PK", flag: "PK", rtl: true },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", speechCode: "id-ID", flag: "ID" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speechCode: "vi-VN", flag: "VN" },
  { code: "th", name: "Thai", nativeName: "ไทย", speechCode: "th-TH", flag: "TH" },
  { code: "pl", name: "Polish", nativeName: "Polski", speechCode: "pl-PL", flag: "PL" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", speechCode: "uk-UA", flag: "UA" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", speechCode: "el-GR", flag: "GR" },
  { code: "he", name: "Hebrew", nativeName: "עברית", speechCode: "he-IL", flag: "IL", rtl: true },
  { code: "sv", name: "Swedish", nativeName: "Svenska", speechCode: "sv-SE", flag: "SE" },
  { code: "no", name: "Norwegian", nativeName: "Norsk", speechCode: "nb-NO", flag: "NO" },
  { code: "cs", name: "Czech", nativeName: "Čeština", speechCode: "cs-CZ", flag: "CZ" },
  { code: "ro", name: "Romanian", nativeName: "Română", speechCode: "ro-RO", flag: "RO" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", speechCode: "sw-KE", flag: "KE" },
];

const LANGUAGE_MAP = new Map<string, LanguageOption>(
  SUPPORTED_LANGUAGES.map((lang) => [lang.code.toLowerCase(), lang])
);

export function findLanguageByCode(code: string | undefined | null): LanguageOption | undefined {
  if (!code) return undefined;
  const normalized = code.trim().toLowerCase();
  if (normalized === "zh") return LANGUAGE_MAP.get("zh-cn");
  if (normalized === "zh-hans") return LANGUAGE_MAP.get("zh-cn");
  if (normalized === "zh-hant") return LANGUAGE_MAP.get("zh-tw");
  return LANGUAGE_MAP.get(normalized);
}

export function getLanguageDisplayName(code: string | undefined | null): string {
  if (!code || code === AUTO_DETECT_CODE) return "Auto-Detect";
  const lang = findLanguageByCode(code);
  return lang ? lang.name : code.toUpperCase();
}

export function isValidTargetLanguage(code: string): boolean {
  return LANGUAGE_MAP.has(code.trim().toLowerCase());
}

export function isValidSourceLanguage(code: string): boolean {
  return code === AUTO_DETECT_CODE || LANGUAGE_MAP.has(code.trim().toLowerCase());
}

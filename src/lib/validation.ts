import { z } from "zod";
import { isValidSourceLanguage, isValidTargetLanguage } from "./languages";

export const MAX_TRANSLATE_CHARS = 5000;

export const TONE_VALUES = [
  "professional",
  "casual",
  "formal",
  "friendly",
  "academic",
] as const;

export const translateRequestSchema = z.object({
  text: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, {
      message: "Please enter text to translate.",
    })
    .refine((val) => val.length <= MAX_TRANSLATE_CHARS, {
      message: `Text exceeds the ${MAX_TRANSLATE_CHARS.toLocaleString()} character limit.`,
    }),
  sourceLanguage: z
    .string()
    .default("auto")
    .refine((val) => isValidSourceLanguage(val), {
      message: "Unsupported source language code.",
    }),
  targetLanguage: z
    .string()
    .refine((val) => isValidTargetLanguage(val), {
      message: "Unsupported target language code.",
    }),
});

export const aiAssistRequestSchema = z.object({
  text: z
    .string()
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, {
      message: "Please enter text for AI analysis.",
    })
    .refine((val) => val.length <= MAX_TRANSLATE_CHARS, {
      message: `Text exceeds the ${MAX_TRANSLATE_CHARS.toLocaleString()} character limit.`,
    }),
  directTranslation: z.string().max(MAX_TRANSLATE_CHARS * 2).optional(),
  sourceLanguage: z
    .string()
    .default("auto")
    .refine((val) => isValidSourceLanguage(val), {
      message: "Unsupported source language code.",
    }),
  targetLanguage: z
    .string()
    .refine((val) => isValidTargetLanguage(val), {
      message: "Unsupported target language code.",
    }),
  tone: z.enum(TONE_VALUES).default("professional"),
  includeGrammarFix: z.boolean().default(true),
  includeAlternatives: z.boolean().default(true),
  includeExplanation: z.boolean().default(true),
  includeSimplification: z.boolean().default(true),
  includeTransliteration: z.boolean().default(true),
  includeVocabulary: z.boolean().default(true),
});

export type TranslateRequestInput = z.infer<typeof translateRequestSchema>;
export type AiAssistRequestInput = z.infer<typeof aiAssistRequestSchema>;

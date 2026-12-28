import { z } from "zod";
import { getLanguageDisplayName } from "@/lib/languages";
import type { AiAssistResponse, ToneOption } from "@/lib/types";
import type { AiAssistRequestInput } from "@/lib/validation";
import { ProviderError } from "./translation";

const aiJsonSchema = z.object({
  smartTranslation: z.string(),
  grammarCorrection: z
    .object({
      correctedSource: z.string(),
      hasChanges: z.boolean(),
      notes: z.array(z.string()).default([]),
    })
    .optional(),
  alternatives: z
    .array(
      z.object({
        text: z.string(),
        nuance: z.string(),
      })
    )
    .default([]),
  explanation: z
    .object({
      summary: z.string(),
      culturalNotes: z.array(z.string()).default([]),
      grammarBreakdown: z.array(z.string()).default([]),
    })
    .optional(),
  simplification: z
    .object({
      simplifiedSource: z.string(),
      simplifiedTranslation: z.string(),
    })
    .optional(),
  transliteration: z
    .object({
      sourceTransliteration: z.string().optional(),
      targetTransliteration: z.string().optional(),
    })
    .optional(),
  vocabulary: z
    .array(
      z.object({
        word: z.string(),
        transliteration: z.string().optional(),
        partOfSpeech: z.string(),
        meaning: z.string(),
        exampleSource: z.string(),
        exampleTranslation: z.string(),
      })
    )
    .default([]),
});

type ResolvedAiConfig =
  | {
      provider: "openai" | "openrouter";
      apiKey: string;
      model: string;
      baseUrl: string;
      label: string;
    }
  | {
      provider: "gemini";
      apiKey: string;
      model: string;
      label: string;
    };

export function getAiProviderStatus(): {
  configured: boolean;
  provider: string | null;
  model: string | null;
  label: string;
} {
  const resolved = resolveAiConfig();
  if (!resolved) {
    return {
      configured: false,
      provider: null,
      model: null,
      label: "Not configured",
    };
  }
  return {
    configured: true,
    provider: resolved.provider,
    model: resolved.model,
    label: resolved.label,
  };
}

function resolveAiConfig(): ResolvedAiConfig | null {
  const preferred = (process.env.AI_PROVIDER || "auto").trim().toLowerCase();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();

  if (preferred === "gemini" && geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || process.env.AI_MODEL?.trim() || "gemini-2.5-flash",
      label: "Google Gemini",
    };
  }

  if (preferred === "openrouter" && openrouterKey) {
    return {
      provider: "openrouter",
      apiKey: openrouterKey,
      model:
        process.env.OPENROUTER_MODEL?.trim() ||
        process.env.AI_MODEL?.trim() ||
        "openai/gpt-4o-mini",
      baseUrl: "https://openrouter.ai/api/v1",
      label: "OpenRouter AI",
    };
  }

  if (preferred === "openai" && openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.AI_MODEL?.trim() || "gpt-4o-mini",
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
        /\/+$/,
        ""
      ),
      label: "OpenAI",
    };
  }

  // Auto priority
  if (openaiKey) {
    return {
      provider: "openai",
      apiKey: openaiKey,
      model: process.env.AI_MODEL?.trim() || "gpt-4o-mini",
      baseUrl: (process.env.OPENAI_BASE_URL?.trim() || "https://api.openai.com/v1").replace(
        /\/+$/,
        ""
      ),
      label: "OpenAI",
    };
  }

  if (geminiKey) {
    return {
      provider: "gemini",
      apiKey: geminiKey,
      model: process.env.GEMINI_MODEL?.trim() || process.env.AI_MODEL?.trim() || "gemini-2.5-flash",
      label: "Google Gemini",
    };
  }

  if (openrouterKey) {
    return {
      provider: "openrouter",
      apiKey: openrouterKey,
      model:
        process.env.OPENROUTER_MODEL?.trim() ||
        process.env.AI_MODEL?.trim() ||
        "openai/gpt-4o-mini",
      baseUrl: "https://openrouter.ai/api/v1",
      label: "OpenRouter AI",
    };
  }

  return null;
}

function buildSystemPrompt(tone: ToneOption): string {
  const toneDescriptions: Record<ToneOption, string> = {
    professional: "clear, polished, workplace-ready, respectful",
    casual: "natural, relaxed, everyday conversational phrasing",
    formal: "elevated, official, ceremonious, diplomatic",
    friendly: "warm, approachable, empathetic, inviting",
    academic: "scholarly, precise, analytical, formal register",
  };

  return [
    "You are LinguaAI, an expert multilingual linguist, translator, and language tutor.",
    `Target tone for smartTranslation: "${tone}" (${toneDescriptions[tone]}).`,
    "Return ONLY valid JSON matching this exact TypeScript shape (no markdown fences, no commentary):",
    `{
  "smartTranslation": "string (natural, context-preserving translation in target language matching the requested tone)",
  "grammarCorrection": {
    "correctedSource": "string (grammatically improved version of the original text in its source language; identical if already correct)",
    "hasChanges": boolean,
    "notes": ["string (short explanation of each grammar fix, empty array if none)"]
  },
  "alternatives": [
    { "text": "string (alternative phrasing in target language)", "nuance": "string (when/why to use this variation)" }
  ],
  "explanation": {
    "summary": "string (clear explanation in English of the meaning, idioms, and nuance)",
    "culturalNotes": ["string"],
    "grammarBreakdown": ["string"]
  },
  "simplification": {
    "simplifiedSource": "string (easy-to-understand version in source language)",
    "simplifiedTranslation": "string (easy-to-understand version in target language)"
  },
  "transliteration": {
    "sourceTransliteration": "string (Latin/English phonetic reading of source text if helpful, or empty string)",
    "targetTransliteration": "string (Latin/English phonetic reading of target smartTranslation)"
  },
  "vocabulary": [
    {
      "word": "string (key word or short phrase from the target translation)",
      "transliteration": "string (phonetic pronunciation in English letters)",
      "partOfSpeech": "string (noun, verb, adjective, phrase, etc.)",
      "meaning": "string (concise English meaning)",
      "exampleSource": "string (short example sentence in English or source language)",
      "exampleTranslation": "string (same example sentence in target language)"
    }
  ]
}`,
    "Provide 2 to 3 helpful alternatives and 3 to 5 high-value vocabulary items (fewer if the input is very short).",
    "Always write explanations, nuances, and meanings in clear English so learners can understand them.",
  ].join("\n");
}

function buildUserPrompt(input: AiAssistRequestInput): string {
  const sourceLabel = getLanguageDisplayName(input.sourceLanguage);
  const targetLabel = getLanguageDisplayName(input.targetLanguage);

  return [
    `Source language: ${sourceLabel} (${input.sourceLanguage})`,
    `Target language: ${targetLabel} (${input.targetLanguage})`,
    `Requested tone: ${input.tone}`,
    input.directTranslation
      ? `Direct machine translation reference: ${input.directTranslation}`
      : "",
    `Requested sections: grammar=${input.includeGrammarFix}, alternatives=${input.includeAlternatives}, explanation=${input.includeExplanation}, simplification=${input.includeSimplification}, transliteration=${input.includeTransliteration}, vocabulary=${input.includeVocabulary}.`,
    `Original text:\n"""\n${input.text}\n"""`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const unfenced = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  try {
    return JSON.parse(unfenced);
  } catch {
    const start = unfenced.indexOf("{");
    const end = unfenced.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(unfenced.slice(start, end + 1));
    }
    throw new Error("AI response did not contain valid JSON.");
  }
}

async function callOpenAiCompatible(
  config: Extract<ResolvedAiConfig, { provider: "openai" | "openrouter" }>,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${config.apiKey}`,
  };
  if (config.provider === "openrouter") {
    headers["HTTP-Referer"] = "http://localhost:3000";
    headers["X-Title"] = "LinguaAI Smart Translator";
  }

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: config.model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(30000),
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson.error?.message) detail = errJson.error.message;
    } catch {
      // ignore
    }
    throw new ProviderError({
      statusCode: response.status === 429 ? 429 : 502,
      code:
        response.status === 401 || response.status === 403
          ? "AI_AUTH_ERROR"
          : response.status === 429
            ? "AI_RATE_LIMITED"
            : "AI_UPSTREAM_ERROR",
      message: `${config.label} returned an error while generating smart insights.`,
      details: detail,
    });
  }

  const json = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = json.choices?.[0]?.message?.content;
  if (!content) {
    throw new ProviderError({
      statusCode: 502,
      code: "AI_EMPTY_RESPONSE",
      message: `${config.label} returned an empty response.`,
    });
  }
  return content;
}

async function callGemini(
  config: Extract<ResolvedAiConfig, { provider: "gemini" }>,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: systemPrompt }],
      },
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(30000),
    cache: "no-store",
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson.error?.message) detail = errJson.error.message;
    } catch {
      // ignore
    }
    throw new ProviderError({
      statusCode: response.status === 429 ? 429 : 502,
      code:
        response.status === 401 || response.status === 403
          ? "AI_AUTH_ERROR"
          : response.status === 429
            ? "AI_RATE_LIMITED"
            : "AI_UPSTREAM_ERROR",
      message: `Google Gemini returned an error while generating smart insights.`,
      details: detail,
    });
  }

  const json = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };

  const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new ProviderError({
      statusCode: 502,
      code: "AI_EMPTY_RESPONSE",
      message: "Google Gemini returned an empty response.",
    });
  }
  return text;
}

export async function performAiAssist(input: AiAssistRequestInput): Promise<AiAssistResponse> {
  const config = resolveAiConfig();
  if (!config) {
    throw new ProviderError({
      statusCode: 503,
      code: "AI_API_UNAVAILABLE",
      message:
        "AI Smart Studio is not configured yet. Direct translation continues to work normally. Add OPENAI_API_KEY, GEMINI_API_KEY, or OPENROUTER_API_KEY in .env.local to unlock AI insights.",
      setupHint:
        "Add OPENAI_API_KEY=your_key (or GEMINI_API_KEY / OPENROUTER_API_KEY) to .env.local and restart the server.",
    });
  }

  const startedAt = Date.now();
  const systemPrompt = buildSystemPrompt(input.tone);
  const userPrompt = buildUserPrompt(input);

  let rawText: string;
  try {
    rawText =
      config.provider === "gemini"
        ? await callGemini(config, systemPrompt, userPrompt)
        : await callOpenAiCompatible(config, systemPrompt, userPrompt);
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    throw new ProviderError({
      statusCode: isTimeout ? 504 : 502,
      code: isTimeout ? "AI_TIMEOUT" : "AI_NETWORK_ERROR",
      message: isTimeout
        ? `${config.label} timed out while analyzing your text.`
        : `Unable to connect to ${config.label}.`,
      details: err instanceof Error ? err.message : undefined,
    });
  }

  try {
    const parsedJson = extractJsonObject(rawText);
    const validated = aiJsonSchema.parse(parsedJson);

    return {
      provider: config.label,
      model: config.model,
      tone: input.tone,
      smartTranslation: validated.smartTranslation,
      grammarCorrection: validated.grammarCorrection,
      alternatives: validated.alternatives,
      explanation: validated.explanation,
      simplification: validated.simplification,
      transliteration: validated.transliteration,
      vocabulary: validated.vocabulary,
      latencyMs: Date.now() - startedAt,
    };
  } catch (err) {
    throw new ProviderError({
      statusCode: 502,
      code: "AI_PARSE_ERROR",
      message: "AI Smart Studio returned an unreadable structure. Please try again.",
      details: err instanceof Error ? err.message : undefined,
    });
  }
}

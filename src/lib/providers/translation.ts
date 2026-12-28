import { findLanguageByCode } from "@/lib/languages";
import type { DirectTranslationResponse } from "@/lib/types";

export class ProviderError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly setupHint?: string;
  readonly details?: string;

  constructor(params: {
    message: string;
    statusCode: number;
    code: string;
    setupHint?: string;
    details?: string;
  }) {
    super(params.message);
    this.name = "ProviderError";
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.setupHint = params.setupHint;
    this.details = params.details;
  }
}

export function getTranslationProviderStatus(): {
  configured: boolean;
  provider: "google" | "azure" | null;
  label: string;
} {
  if (process.env.GOOGLE_TRANSLATE_API_KEY?.trim()) {
    return {
      configured: true,
      provider: "google",
      label: "Google Cloud Translation API",
    };
  }
  if (process.env.AZURE_TRANSLATOR_KEY?.trim()) {
    return {
      configured: true,
      provider: "azure",
      label: "Microsoft Azure Translator",
    };
  }
  return {
    configured: false,
    provider: null,
    label: "Not configured",
  };
}

function normalizeLanguageCodeForGoogle(code: string): string {
  const lang = findLanguageByCode(code);
  return lang ? lang.code : code;
}

function normalizeLanguageCodeForAzure(code: string): string {
  const lang = findLanguageByCode(code);
  return lang?.azureCode ?? lang?.code ?? code;
}

async function translateWithGoogle(params: {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  apiKey: string;
}): Promise<DirectTranslationResponse> {
  const startedAt = Date.now();
  const isAuto = params.sourceLanguage === "auto";
  const target = normalizeLanguageCodeForGoogle(params.targetLanguage);

  const payload: Record<string, string> = {
    q: params.text,
    target,
    format: "text",
  };

  if (!isAuto) {
    payload.source = normalizeLanguageCodeForGoogle(params.sourceLanguage);
  }

  let response: Response;
  try {
    response = await fetch("https://translation.googleapis.com/language/translate/v2", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": params.apiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
  } catch (err) {
    const isTimeout = err instanceof Error && err.name === "TimeoutError";
    throw new ProviderError({
      statusCode: 504,
      code: isTimeout ? "TRANSLATION_TIMEOUT" : "TRANSLATION_NETWORK_ERROR",
      message: isTimeout
        ? "Google Cloud Translation API timed out. Please try again."
        : "Unable to reach Google Cloud Translation API. Check your network connection.",
      details: err instanceof Error ? err.message : undefined,
    });
  }

  if (!response.ok) {
    let apiErrorMessage = `Google Cloud Translation API returned HTTP ${response.status}.`;
    try {
      const errorJson = (await response.json()) as {
        error?: { message?: string; status?: string };
      };
      if (errorJson.error?.message) {
        apiErrorMessage = errorJson.error.message;
      }
    } catch {
      // Ignore unparseable error bodies
    }

    if (response.status === 401 || response.status === 403) {
      throw new ProviderError({
        statusCode: 502,
        code: "TRANSLATION_AUTH_ERROR",
        message: "Google Cloud Translation API rejected the configured credentials.",
        setupHint:
          "Verify GOOGLE_TRANSLATE_API_KEY in .env.local and ensure the Cloud Translation API is enabled in Google Cloud Console.",
        details: apiErrorMessage,
      });
    }

    if (response.status === 429) {
      throw new ProviderError({
        statusCode: 429,
        code: "TRANSLATION_RATE_LIMITED",
        message: "Translation quota or rate limit reached. Please wait a moment and try again.",
        details: apiErrorMessage,
      });
    }

    throw new ProviderError({
      statusCode: 502,
      code: "TRANSLATION_UPSTREAM_ERROR",
      message: "Translation provider returned an error while translating your text.",
      details: apiErrorMessage,
    });
  }

  const json = (await response.json()) as {
    data?: {
      translations?: Array<{
        translatedText?: string;
        detectedSourceLanguage?: string;
      }>;
    };
  };

  const first = json.data?.translations?.[0];
  if (!first || typeof first.translatedText !== "string") {
    throw new ProviderError({
      statusCode: 502,
      code: "TRANSLATION_INVALID_RESPONSE",
      message: "Translation provider returned an unexpected empty response.",
    });
  }

  return {
    translatedText: first.translatedText,
    detectedSourceLanguage: isAuto
      ? first.detectedSourceLanguage
      : params.sourceLanguage,
    sourceLanguage: params.sourceLanguage,
    targetLanguage: params.targetLanguage,
    provider: "google",
    characterCount: params.text.length,
    latencyMs: Date.now() - startedAt,
  };
}

async function translateWithAzure(params: {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
  apiKey: string;
}): Promise<DirectTranslationResponse> {
  const startedAt = Date.now();
  const isAuto = params.sourceLanguage === "auto";
  const endpoint = (
    process.env.AZURE_TRANSLATOR_ENDPOINT?.trim() ||
    "https://api.cognitive.microsofttranslator.com"
  ).replace(/\/+$/, "");
  const region = process.env.AZURE_TRANSLATOR_REGION?.trim() || "global";

  const query = new URLSearchParams({
    "api-version": "3.0",
    to: normalizeLanguageCodeForAzure(params.targetLanguage),
  });
  if (!isAuto) {
    query.set("from", normalizeLanguageCodeForAzure(params.sourceLanguage));
  }

  let response: Response;
  try {
    response = await fetch(`${endpoint}/translate?${query.toString()}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Ocp-Apim-Subscription-Key": params.apiKey,
        "Ocp-Apim-Subscription-Region": region,
      },
      body: JSON.stringify([{ Text: params.text }]),
      signal: AbortSignal.timeout(15000),
      cache: "no-store",
    });
  } catch (err) {
    throw new ProviderError({
      statusCode: 504,
      code: "TRANSLATION_NETWORK_ERROR",
      message: "Unable to reach Microsoft Azure Translator API.",
      details: err instanceof Error ? err.message : undefined,
    });
  }

  if (!response.ok) {
    let details = `HTTP ${response.status}`;
    try {
      const errJson = (await response.json()) as { error?: { message?: string } };
      if (errJson.error?.message) details = errJson.error.message;
    } catch {
      // ignore
    }

    throw new ProviderError({
      statusCode: 502,
      code:
        response.status === 401 || response.status === 403
          ? "TRANSLATION_AUTH_ERROR"
          : response.status === 429
            ? "TRANSLATION_RATE_LIMITED"
            : "TRANSLATION_UPSTREAM_ERROR",
      message: "Microsoft Azure Translator returned an error.",
      setupHint: "Verify AZURE_TRANSLATOR_KEY and AZURE_TRANSLATOR_REGION in .env.local.",
      details,
    });
  }

  const json = (await response.json()) as Array<{
    detectedLanguage?: { language?: string; score?: number };
    translations?: Array<{ text?: string; to?: string }>;
  }>;

  const item = json?.[0];
  const translation = item?.translations?.[0];
  if (!translation || typeof translation.text !== "string") {
    throw new ProviderError({
      statusCode: 502,
      code: "TRANSLATION_INVALID_RESPONSE",
      message: "Azure Translator returned an unexpected empty response.",
    });
  }

  return {
    translatedText: translation.text,
    detectedSourceLanguage: isAuto
      ? item.detectedLanguage?.language
      : params.sourceLanguage,
    detectionConfidence: item.detectedLanguage?.score,
    sourceLanguage: params.sourceLanguage,
    targetLanguage: params.targetLanguage,
    provider: "azure",
    characterCount: params.text.length,
    latencyMs: Date.now() - startedAt,
  };
}

export async function performDirectTranslation(params: {
  text: string;
  sourceLanguage: string;
  targetLanguage: string;
}): Promise<DirectTranslationResponse> {
  const googleKey = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
  if (googleKey) {
    return translateWithGoogle({ ...params, apiKey: googleKey });
  }

  const azureKey = process.env.AZURE_TRANSLATOR_KEY?.trim();
  if (azureKey) {
    return translateWithAzure({ ...params, apiKey: azureKey });
  }

  throw new ProviderError({
    statusCode: 503,
    code: "TRANSLATION_API_UNAVAILABLE",
    message:
      "Real-time translation service is not configured yet. Add your Google Cloud Translation API key (or Azure Translator key) to .env.local on the server.",
    setupHint:
      "Create a .env.local file in the project root with GOOGLE_TRANSLATE_API_KEY=your_key and restart the Next.js server.",
  });
}

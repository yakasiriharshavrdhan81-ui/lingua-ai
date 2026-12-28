import { NextResponse } from "next/server";
import { getAiProviderStatus } from "@/lib/providers/ai";
import { getTranslationProviderStatus } from "@/lib/providers/translation";
import type { ProviderHealthResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse<ProviderHealthResponse>> {
  return NextResponse.json({
    translation: getTranslationProviderStatus(),
    ai: getAiProviderStatus(),
  });
}

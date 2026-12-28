import { NextRequest, NextResponse } from "next/server";
import { performDirectTranslation, ProviderError } from "@/lib/providers/translation";
import { translateRequestSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        code: "INVALID_JSON",
        message: "Request body must be valid JSON.",
      },
      { status: 400 }
    );
  }

  const parsed = translateRequestSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        code: "VALIDATION_ERROR",
        message: firstIssue?.message || "Invalid translation request.",
      },
      { status: 400 }
    );
  }

  try {
    const result = await performDirectTranslation(parsed.data);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof ProviderError) {
      return NextResponse.json(
        {
          code: err.code,
          message: err.message,
          setupHint: err.setupHint,
          details: err.details,
        },
        { status: err.statusCode }
      );
    }

    return NextResponse.json(
      {
        code: "INTERNAL_ERROR",
        message: "Unexpected error occurred while translating text.",
      },
      { status: 500 }
    );
  }
}

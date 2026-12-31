import { NextResponse } from "next/server";
import { readJsonBody, validationError } from "@/lib/api";
import { EngineUnavailableError } from "@/lib/engine/contract";
import { getEngine } from "@/lib/engine/engine";
import { analyzeRequestSchema } from "@/lib/engine/schemas";
import { enforceRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "analyze", 60, 60_000);
  if (limited) return limited;

  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = analyzeRequestSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const plan = await getEngine().analyze(parsed.data.input, parsed.data.answers ?? {});
    return NextResponse.json(plan, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof EngineUnavailableError) {
      return NextResponse.json(
        { error: "engine_unavailable", message: error.message },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[reqclarify] analysis failed:", error);
    return NextResponse.json(
      { error: "analysis_failed", message: "The analysis could not be completed. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

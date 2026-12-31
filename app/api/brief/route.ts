import { NextResponse } from "next/server";
import { readJsonBody, validationError } from "@/lib/api";
import { encodeBrief } from "@/lib/brief-codec";
import { EngineUnavailableError } from "@/lib/engine/contract";
import { getEngine } from "@/lib/engine/engine";
import { briefRequestSchema, briefSchema } from "@/lib/engine/schemas";

export async function POST(request: Request) {
  const body = await readJsonBody(request);
  if (!body.ok) return body.response;

  const parsed = briefRequestSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const brief = await getEngine().generateBrief({
      input: parsed.data.input,
      answers: parsed.data.answers,
    });
    const validated = briefSchema.parse(brief);
    return NextResponse.json({ encoded: encodeBrief(validated) });
  } catch (error) {
    if (error instanceof EngineUnavailableError) {
      return NextResponse.json({ error: "engine_unavailable", message: error.message }, { status: 503 });
    }
    console.error("[reqclarify] brief generation failed:", error);
    return NextResponse.json(
      { error: "brief_failed", message: "The brief could not be generated. Please try again." },
      { status: 500 },
    );
  }
}

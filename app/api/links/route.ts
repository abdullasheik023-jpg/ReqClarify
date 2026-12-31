import { NextResponse } from "next/server";
import { z } from "zod";
import { MAX_LINK_BODY_BYTES, readJsonBody, validationError } from "@/lib/api";
import { decodeBrief } from "@/lib/brief-codec";
import { createBriefLink } from "@/lib/brief-links";
import { DatabaseNotConfiguredError, isDatabaseConfigured } from "@/lib/db";
import { LIMITS } from "@/lib/engine/limits";
import { enforceRateLimit } from "@/lib/rate-limit";

const createLinkSchema = z.object({
  encoded: z.string().min(1).max(LIMITS.maxEncodedBrief),
});

export async function POST(request: Request) {
  const limited = enforceRateLimit(request, "links", 12, 60_000);
  if (limited) return limited;

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      {
        error: "storage_unavailable",
        message: "Share links are not available right now. You can still copy or download the brief.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const body = await readJsonBody(request, MAX_LINK_BODY_BYTES);
  if (!body.ok) return body.response;

  const parsed = createLinkSchema.safeParse(body.data);
  if (!parsed.success) return validationError(parsed.error);

  const brief = decodeBrief(parsed.data.encoded);
  if (!brief) {
    return NextResponse.json(
      { error: "invalid_brief", message: "This brief could not be read. Generate it again and retry." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const { id, expiresAt } = await createBriefLink(brief);
    return NextResponse.json(
      { id, path: `/b/${id}`, expiresAt: expiresAt.toISOString() },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: "storage_unavailable", message: "Share links are not available right now." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[reqclarify] creating share link failed:", error);
    return NextResponse.json(
      { error: "link_failed", message: "The share link could not be created. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

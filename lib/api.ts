import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export const MAX_JSON_BODY_BYTES = 64 * 1024;
export const MAX_LINK_BODY_BYTES = 200 * 1024;

type JsonReadResult =
  | { ok: true; data: unknown }
  | { ok: false; response: NextResponse };

function payloadError(status: number, error: string, message: string): NextResponse {
  return NextResponse.json({ error, message }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Reads a JSON request body with a hard size cap so malformed or oversized
 * payloads are rejected before they reach the engine.
 */
export async function readJsonBody(
  request: Request,
  maxBytes: number = MAX_JSON_BODY_BYTES,
): Promise<JsonReadResult> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declared) && declared > maxBytes) {
    return {
      ok: false,
      response: payloadError(413, "payload_too_large", "The request is too large to process."),
    };
  }

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return {
      ok: false,
      response: payloadError(400, "invalid_body", "The request body could not be read."),
    };
  }

  if (raw.length > maxBytes) {
    return {
      ok: false,
      response: payloadError(413, "payload_too_large", "The request is too large to process."),
    };
  }

  if (raw.trim().length === 0) {
    return {
      ok: false,
      response: payloadError(400, "invalid_json", "The request body must be valid JSON."),
    };
  }

  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      response: payloadError(400, "invalid_json", "The request body must be valid JSON."),
    };
  }
}

export function validationError(error: ZodError): NextResponse {
  const issues = error.issues.map((issue) => ({
    path: issue.path.join("."),
    message: issue.message,
  }));
  const inputIssue = error.issues.find((issue) => issue.path[0] === "input");
  return NextResponse.json(
    {
      error: "invalid_request",
      message: inputIssue?.message ?? "Some of the submitted answers are invalid. Go back and check them.",
      issues,
    },
    { status: 400, headers: { "Cache-Control": "no-store" } },
  );
}

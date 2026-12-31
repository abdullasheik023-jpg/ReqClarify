import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export async function readJsonBody(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    return { ok: true, data: await request.json() };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "invalid_json", message: "The request body must be valid JSON." },
        { status: 400 },
      ),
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
    { status: 400 },
  );
}

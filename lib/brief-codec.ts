import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { LIMITS } from "@/lib/engine/limits";
import { briefSchema, type ProjectBrief } from "@/lib/engine/schemas";

const MAX_BRIEF_JSON_CHARS = 400_000;

/**
 * Briefs are portable: the whole brief can travel in the report URL compressed,
 * or be stored behind a short link. Every decoded brief is re-validated against
 * the schema, so tampered input never reaches the UI.
 */
export function encodeBrief(brief: ProjectBrief): string {
  return compressToEncodedURIComponent(JSON.stringify(brief));
}

export function decodeBrief(encoded: string): ProjectBrief | null {
  if (!encoded || encoded.length > LIMITS.maxEncodedBrief) return null;
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    return parseBriefJson(json);
  } catch {
    return null;
  }
}

export function parseBriefJson(json: string): ProjectBrief | null {
  if (!json || json.length > MAX_BRIEF_JSON_CHARS) return null;
  try {
    const parsed = briefSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

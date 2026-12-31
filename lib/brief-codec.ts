import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { LIMITS } from "@/lib/engine/limits";
import { briefSchema, type ProjectBrief } from "@/lib/engine/schemas";

/**
 * Briefs are stateless: the whole brief travels in the report URL, compressed.
 * That keeps the MVP free of accounts and storage while still making a report
 * refresh-safe and shareable. Every decoded brief is re-validated against the schema.
 */
export function encodeBrief(brief: ProjectBrief): string {
  return compressToEncodedURIComponent(JSON.stringify(brief));
}

export function decodeBrief(encoded: string): ProjectBrief | null {
  if (!encoded || encoded.length > LIMITS.maxEncodedBrief) return null;
  try {
    const json = decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = briefSchema.safeParse(JSON.parse(json));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

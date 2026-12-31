import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { decodeBrief, encodeBrief } from "@/lib/brief-codec";
import { getDb } from "@/lib/db";
import { briefLinks } from "@/lib/db/schema";
import type { ProjectBrief } from "@/lib/engine/schemas";

/** Share links stay valid for half a year; expired rows are simply ignored. */
export const BRIEF_LINK_TTL_DAYS = 180;
/** 9 random bytes -> 12 base64url characters (72 bits of entropy). */
export const LINK_ID_PATTERN = /^[A-Za-z0-9_-]{12}$/;

export type BriefLinkLookup =
  | { status: "found"; brief: ProjectBrief; createdAt: Date; expiresAt: Date }
  | { status: "expired" }
  | { status: "missing" }
  | { status: "unavailable" };

export function createLinkId(): string {
  return randomBytes(9).toString("base64url");
}

export async function createBriefLink(brief: ProjectBrief): Promise<{ id: string; expiresAt: Date }> {
  const db = getDb();
  const expiresAt = new Date(Date.now() + BRIEF_LINK_TTL_DAYS * 24 * 60 * 60 * 1000);
  const id = createLinkId();

  await db.insert(briefLinks).values({
    id,
    payload: encodeBrief(brief),
    domainId: brief.domain.id,
    title: brief.title.slice(0, 200),
    expiresAt,
  });

  return { id, expiresAt };
}

export async function getBriefLink(id: string): Promise<BriefLinkLookup> {
  if (!LINK_ID_PATTERN.test(id)) return { status: "missing" };

  let db: ReturnType<typeof getDb>;
  try {
    db = getDb();
  } catch {
    return { status: "unavailable" };
  }

  try {
    const rows = await db
      .select({
        payload: briefLinks.payload,
        createdAt: briefLinks.createdAt,
        expiresAt: briefLinks.expiresAt,
      })
      .from(briefLinks)
      .where(eq(briefLinks.id, id))
      .limit(1);

    const row = rows[0];
    if (!row) return { status: "missing" };
    if (row.expiresAt.getTime() <= Date.now()) return { status: "expired" };

    const brief = decodeBrief(row.payload);
    if (!brief) return { status: "unavailable" };

    return { status: "found", brief, createdAt: row.createdAt, expiresAt: row.expiresAt };
  } catch (error) {
    console.error("[reqclarify] brief link lookup failed:", error);
    return { status: "unavailable" };
  }
}

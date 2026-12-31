import { existsSync, readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { decodeBrief, encodeBrief } from "@/lib/brief-codec";
import {
  BRIEF_LINK_TTL_DAYS,
  createBriefLink,
  createLinkId,
  getBriefLink,
  LINK_ID_PATTERN,
} from "@/lib/brief-links";
import { closeDb, getDb } from "@/lib/db";
import { briefLinks } from "@/lib/db/schema";
import { ruleBasedEngine } from "@/lib/engine/rules-engine";
import { briefSchema, shareLinkResponseSchema } from "@/lib/engine/schemas";

/** Vitest does not load Next's env files, so pick up DATABASE_URL like the dev server would. */
function loadDatabaseUrl(): string | null {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env.local", ".env.development.local", ".env"]) {
    if (!existsSync(file)) continue;
    const line = readFileSync(file, "utf8")
      .split("\n")
      .find((entry) => entry.startsWith("DATABASE_URL="));
    if (line) return line.slice("DATABASE_URL=".length).trim().replace(/^['"]|['"]$/g, "");
  }
  return null;
}

const databaseUrl = loadDatabaseUrl();
if (databaseUrl) process.env.DATABASE_URL = databaseUrl;
const hasDatabase = Boolean(databaseUrl);

const INPUT =
  "I want to build a home automation system to control lights and fans from my phone and monitor the water tank with alerts";

async function makeBrief() {
  const brief = await ruleBasedEngine.generateBrief({ input: INPUT, answers: {} });
  return briefSchema.parse(brief);
}

async function removeLink(id: string) {
  await getDb().delete(briefLinks).where(eq(briefLinks.id, id));
}

describe("short link ids", () => {
  it("creates unguessable URL-safe ids", () => {
    const ids = new Set(Array.from({ length: 50 }, () => createLinkId()));
    expect(ids.size).toBe(50);
    for (const id of ids) {
      expect(id).toMatch(LINK_ID_PATTERN);
      expect(id).toHaveLength(12);
    }
  });

  it("treats malformed ids as missing without touching the database", async () => {
    expect(await getBriefLink("short")).toEqual({ status: "missing" });
    expect(await getBriefLink("../../etc/passwd")).toEqual({ status: "missing" });
    expect(await getBriefLink("abc def ghijk")).toEqual({ status: "missing" });
    expect(await getBriefLink("x".repeat(500))).toEqual({ status: "missing" });
  });

  it("keeps the brief payload identical after an encode/decode round trip", async () => {
    const brief = await makeBrief();
    const decoded = decodeBrief(encodeBrief(brief));
    expect(decoded).toEqual(brief);
  });

  it("validates the share link API response shape", () => {
    const parsed = shareLinkResponseSchema.safeParse({
      id: createLinkId(),
      path: "/b/abcdefghijkl",
      expiresAt: new Date().toISOString(),
    });
    expect(parsed.success).toBe(true);
    expect(shareLinkResponseSchema.safeParse({ id: "x" }).success).toBe(false);
  });
});

describe("share link storage", () => {
  it("reports unavailable when the database is not configured", async () => {
    const saved = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;
    try {
      expect(await getBriefLink("abcdefghijkl")).toEqual({ status: "unavailable" });
      await expect(makeBrief().then((brief) => createBriefLink(brief))).rejects.toThrow(
        /DATABASE_URL/,
      );
    } finally {
      if (saved) process.env.DATABASE_URL = saved;
    }
  });

  it.skipIf(!hasDatabase)("stores and returns a brief behind its short id", async () => {
    const brief = await makeBrief();
    const { id, expiresAt } = await createBriefLink(brief);
    try {
      expect(id).toMatch(LINK_ID_PATTERN);
      const days = (expiresAt.getTime() - Date.now()) / 86_400_000;
      expect(days).toBeGreaterThan(BRIEF_LINK_TTL_DAYS - 1);
      expect(days).toBeLessThanOrEqual(BRIEF_LINK_TTL_DAYS);

      const lookup = await getBriefLink(id);
      expect(lookup.status).toBe("found");
      if (lookup.status === "found") {
        expect(lookup.brief).toEqual(brief);
        expect(lookup.expiresAt.getTime()).toBe(expiresAt.getTime());
      }
    } finally {
      await removeLink(id);
    }
    expect(await getBriefLink(id)).toEqual({ status: "missing" });
  });

  it.skipIf(!hasDatabase)("reports an expired link as expired, not missing", async () => {
    const brief = await makeBrief();
    const id = createLinkId();
    await getDb().insert(briefLinks).values({
      id,
      payload: encodeBrief(brief),
      domainId: brief.domain.id,
      title: brief.title.slice(0, 200),
      expiresAt: new Date(Date.now() - 60_000),
    });
    try {
      expect(await getBriefLink(id)).toEqual({ status: "expired" });
    } finally {
      await removeLink(id);
    }
  });

  it.skipIf(!hasDatabase)("reports a corrupted payload as unavailable rather than crashing", async () => {
    const id = createLinkId();
    await getDb().insert(briefLinks).values({
      id,
      payload: "not-a-brief",
      domainId: "general",
      title: "broken",
      expiresAt: new Date(Date.now() + 86_400_000),
    });
    try {
      expect(await getBriefLink(id)).toEqual({ status: "unavailable" });
    } finally {
      await removeLink(id);
    }
  });
});

afterAll(async () => {
  if (!hasDatabase) return;
  // The shared pool keeps the test process alive otherwise.
  await closeDb();
});

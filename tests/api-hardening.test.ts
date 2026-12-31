import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_JSON_BODY_BYTES, readJsonBody, validationError } from "@/lib/api";
import { enforceRateLimit, rateLimit } from "@/lib/rate-limit";
import { z } from "zod";

function postRequest(body: string, headers: Record<string, string> = {}, url = "http://localhost/api/test") {
  return new Request(url, { method: "POST", body, headers });
}

afterEach(() => {
  vi.useRealTimers();
});

describe("rateLimit", () => {
  it("allows requests up to the limit and blocks the rest", () => {
    const key = `test-${Math.random()}`;
    for (let i = 0; i < 3; i += 1) {
      const result = rateLimit(key, 3, 60_000);
      expect(result.ok).toBe(true);
      expect(result.remaining).toBe(2 - i);
    }
    const blocked = rateLimit(key, 3, 60_000);
    expect(blocked.ok).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });

  it("keeps separate budgets per key", () => {
    const a = `a-${Math.random()}`;
    const b = `b-${Math.random()}`;
    for (let i = 0; i < 2; i += 1) rateLimit(a, 2, 60_000);
    expect(rateLimit(a, 2, 60_000).ok).toBe(false);
    expect(rateLimit(b, 2, 60_000).ok).toBe(true);
  });

  it("resets once the window passes", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
    const key = `window-${Math.random()}`;
    expect(rateLimit(key, 1, 10_000).ok).toBe(true);
    expect(rateLimit(key, 1, 10_000).ok).toBe(false);
    vi.setSystemTime(new Date("2026-01-01T00:00:11Z"));
    expect(rateLimit(key, 1, 10_000).ok).toBe(true);
  });

  it("returns a 429 with Retry-After from enforceRateLimit", async () => {
    const request = new Request("http://localhost/api/links", {
      method: "POST",
      headers: { "x-forwarded-for": `10.0.0.${Math.floor(Math.random() * 250)}` },
    });
    const name = `enforce-${Math.random()}`;
    let response: Response | null = null;
    for (let i = 0; i < 3; i += 1) response = enforceRateLimit(request, name, 2, 60_000);
    expect(response?.status).toBe(429);
    expect(Number(response?.headers.get("Retry-After"))).toBeGreaterThanOrEqual(1);
    const body = (await response?.json()) as { error: string; message: string };
    expect(body.error).toBe("rate_limited");
    expect(body.message).toMatch(/too many requests/i);
  });
});

describe("readJsonBody", () => {
  it("parses a valid JSON body", async () => {
    const result = await readJsonBody(postRequest(JSON.stringify({ hello: "world" })));
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data).toEqual({ hello: "world" });
  });

  it("rejects malformed JSON with a 400", async () => {
    const result = await readJsonBody(postRequest("{not json"));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(400);
      const body = await result.response.json();
      expect(body.error).toBe("invalid_json");
    }
  });

  it("rejects an empty body", async () => {
    const result = await readJsonBody(postRequest("   "));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(400);
  });

  it("rejects a body over the size cap with a 413", async () => {
    const oversized = JSON.stringify({ input: "x".repeat(MAX_JSON_BODY_BYTES + 10) });
    const result = await readJsonBody(postRequest(oversized));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(413);
      const body = await result.response.json();
      expect(body.error).toBe("payload_too_large");
    }
  });

  it("honours a custom size cap", async () => {
    const payload = JSON.stringify({ encoded: "x".repeat(200) });
    const blocked = await readJsonBody(postRequest(payload), 100);
    expect(blocked.ok).toBe(false);
    if (!blocked.ok) expect(blocked.response.status).toBe(413);
    const allowed = await readJsonBody(postRequest(payload), 10_000);
    expect(allowed.ok).toBe(true);
  });

  it("rejects when the declared content-length is over the cap", async () => {
    const request = postRequest("{}", { "content-length": String(MAX_JSON_BODY_BYTES + 1) });
    const result = await readJsonBody(request);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(413);
  });
});

describe("validationError", () => {
  it("returns the first input issue as the human message", async () => {
    const schema = z.object({ input: z.string().min(20, "Please add a little more detail.") });
    const parsed = schema.safeParse({ input: "short" });
    expect(parsed.success).toBe(false);
    const response = validationError(parsed.error!);
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe("invalid_request");
    expect(body.message).toBe("Please add a little more detail.");
    expect(body.issues[0].path).toBe("input");
  });

  it("falls back to a generic message for non-input issues", async () => {
    const schema = z.object({ answers: z.record(z.string(), z.string()) });
    const parsed = schema.safeParse({ answers: { q1: 5 } });
    const response = validationError(parsed.error!);
    const body = await response.json();
    expect(body.message).toMatch(/submitted answers are invalid/i);
  });
});

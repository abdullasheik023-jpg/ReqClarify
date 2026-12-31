import { Client } from "pg";
import { expect, test } from "@playwright/test";
import { HOME_AUTOMATION_INPUT } from "./support";

const databaseUrl = process.env.DATABASE_URL;

async function createBriefPayload(request: import("@playwright/test").APIRequestContext) {
  const response = await request.post("/api/brief", {
    data: { input: HOME_AUTOMATION_INPUT, answers: {} },
  });
  expect(response.status()).toBe(200);
  const body = (await response.json()) as { encoded: string };
  return body.encoded;
}

test.describe("share links", () => {
  test.skip(
    !databaseUrl,
    "DATABASE_URL is not configured; connect the Neon database to run share-link tests.",
  );

  test("creates a short link that opens the same brief", async ({ page, context, request }) => {
    const encoded = await createBriefPayload(request);
    await page.goto(`/brief?d=${encodeURIComponent(encoded)}`);

    const heading = (await page.getByRole("heading", { level: 1 }).innerText()).trim();
    await page.getByRole("button", { name: /create share link/i }).click();

    const shareField = page.getByLabel(/shareable link/i);
    await expect(shareField).toBeVisible();
    const url = await shareField.inputValue();
    expect(url).toMatch(/^https?:\/\/.+\/b\/[A-Za-z0-9_-]{12}$/);
    await expect(page.getByRole("button", { name: /share link ready/i })).toBeDisabled();

    const shared = await context.newPage();
    await shared.goto(url);
    await expect(shared.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(shared.getByLabel(/shareable link/i)).toHaveValue(url);
    await expect(shared.getByText(/link stays active until/i)).toBeVisible();
    await shared.close();
  });

  test("explains unknown or malformed links instead of failing", async ({ page }) => {
    await page.goto("/b/aaaaaaaaaaaa");
    await expect(page.getByText(/this brief link is incomplete/i)).toBeVisible();

    await page.goto("/b/not-a-valid-id");
    await expect(page.getByText(/this brief link is incomplete/i)).toBeVisible();

    await page.goto("/brief?d=definitely-not-a-brief");
    await expect(page.getByText(/this brief link is incomplete/i)).toBeVisible();
    await expect(page.getByRole("link", { name: /start a new brief/i })).toBeVisible();
  });

  test("shows an expired state for an old share link", async ({ page }) => {
    const id = `e2eexpired${Math.random().toString(36).slice(2, 6)}`.slice(0, 12).padEnd(12, "x");
    const client = new Client({ connectionString: databaseUrl });
    await client.connect();
    try {
      await client.query(
        `INSERT INTO public.brief_links (id, payload, domain_id, title, expires_at)
         VALUES ($1, $2, $3, $4, now() - interval '1 day')`,
        [id, "expired-payload", "general", "Expired test brief"],
      );
      await page.goto(`/b/${id}`);
      await expect(page.getByText(/this share link has expired/i)).toBeVisible();
      await expect(page.getByRole("link", { name: /start a new brief/i })).toBeVisible();
    } finally {
      await client.query(`DELETE FROM public.brief_links WHERE id = $1`, [id]);
      await client.end();
    }
  });

  test("rejects invalid payloads on the links API", async ({ request }) => {
    const badPayload = await request.post("/api/links", { data: { encoded: "not-a-brief" } });
    expect(badPayload.status()).toBe(400);
    expect((await badPayload.json()).error).toBe("invalid_brief");

    const missingField = await request.post("/api/links", { data: {} });
    expect(missingField.status()).toBe(400);

    const oversized = await request.post("/api/links", {
      data: { encoded: "x".repeat(200_000) },
    });
    expect([400, 413]).toContain(oversized.status());
  });
});

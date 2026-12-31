/**
 * Walks the live ReqClarify deployment through every user-facing flow, checks the
 * outcome, and captures the screenshots used in docs/ and the product report.
 *
 *   node scripts/verify-production.mjs
 *   VERIFY_BASE=http://127.0.0.1:3000 VERIFY_SHOTS=/tmp/shots node scripts/verify-production.mjs
 *
 * The expired-link check inserts one throwaway row (already expired) and deletes
 * it again; every other step only reads or creates a normal share link.
 */
import { chromium, expect } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import pg from "pg";

const BASE = (process.env.VERIFY_BASE ?? "https://reqclarify.vercel.app").replace(/\/$/, "");
const SHOTS = resolve(process.env.VERIFY_SHOTS ?? "docs/screenshots");
const REPORT = resolve(process.env.VERIFY_REPORT ?? "docs/verification/production-report.json");
mkdirSync(SHOTS, { recursive: true });
mkdirSync(dirname(REPORT), { recursive: true });

const HOME_INPUT =
  "I want to build a home automation system to control lights and fans from my phone and monitor the water tank with alerts";
const AMBIGUOUS_INPUT = "A pharmacy app where patients order medicine with a cart and checkout";

const report = { base: BASE, startedAt: new Date().toISOString(), checks: [], shots: [], errors: [] };

function check(name, ok, detail = "") {
  report.checks.push({ name, ok: Boolean(ok), detail: String(detail).slice(0, 400) });
  console.log(`${ok ? "PASS" : "FAIL"} — ${name}${detail ? ` (${String(detail).slice(0, 200)})` : ""}`);
}

function databaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  for (const file of [".env.local", ".env.development.local"]) {
    if (!existsSync(file)) continue;
    const line = readFileSync(file, "utf8").split("\n").find((l) => l.startsWith("DATABASE_URL="));
    if (line) return line.slice("DATABASE_URL=".length).trim().replace(/^['"]|['"]$/g, "");
  }
  return undefined;
}

const PROMPT = 'section[aria-labelledby$="-prompt"] h2';
const analysisPanel = (page) => page.getByRole("complementary", { name: /analysis of your request/i });

async function currentPrompt(page) {
  const heading = page.locator(PROMPT).first();
  await heading.waitFor({ state: "visible", timeout: 20000 });
  return (await heading.innerText()).trim();
}

async function openAndAnalyse(page, input) {
  await page.goto(`${BASE}/workspace`, { waitUntil: "domcontentloaded" });
  await page.getByRole("textbox").first().fill(input);
  await page.getByRole("button", { name: /analyse request/i }).click();
  await analysisPanel(page).waitFor({ state: "visible", timeout: 20000 });
  await currentPrompt(page);
}

async function answerFirst(page) {
  const scope = page.locator('section[aria-labelledby$="-prompt"]');
  const optionLabels = scope.locator(
    'label:has(input[type="radio"]:not([value="__other__"]), input[type="checkbox"]:not([value="__other__"]))',
  );
  if ((await optionLabels.count()) > 0) {
    await optionLabels.first().click();
    return;
  }
  const otherLabel = scope.locator('label:has(input[value="__other__"])').first();
  if ((await otherLabel.count()) > 0) {
    await otherLabel.click();
    await scope.locator('input[type="text"]').first().fill("A small pilot team before rollout");
    return;
  }
  const textarea = scope.locator("textarea").first();
  if ((await textarea.count()) > 0) {
    await textarea.fill("A small pilot team before full rollout");
    return;
  }
  await scope.locator('input[type="text"], input:not([type])').first().fill("Pilot within 8 weeks");
}

async function noOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
}

async function shot(page, name, opts = {}) {
  const path = `${SHOTS}/${name}.png`;
  await page.screenshot({ path, ...opts });
  report.shots.push(path);
  console.log(`  shot → ${path}`);
}

/** Answers questions until the brief opens, capturing one follow-up question. */
async function clarifyUntilBrief(page, { followUpShotName } = {}) {
  const prompts = [await currentPrompt(page)];
  let followUpShot = false;
  let reachedBrief = false;

  for (let step = 0; step < 16; step += 1) {
    const before = await currentPrompt(page);
    await answerFirst(page);
    await page.waitForTimeout(450);
    const after = await currentPrompt(page).catch(() => before);
    if (after !== before) {
      prompts.push(after);
      continue;
    }

    const isFollowUp = prompts.length > 1 && /tank|motor|sens|alert|level/i.test(before);
    if (followUpShotName && !followUpShot && isFollowUp) {
      await shot(page, followUpShotName);
      followUpShot = true;
    }

    const generate = page.getByRole("button", { name: /generate brief/i });
    const next = page.getByRole("button", { name: /^next$/i });
    const isLast = (await generate.count()) > 0;
    await (isLast ? generate : next).click();
    if (isLast) {
      reachedBrief = true;
      break;
    }
    await page.waitForTimeout(300);
    prompts.push(await currentPrompt(page));
  }

  await page.waitForURL(/\/brief\?d=/, { timeout: 20000 }).catch(() => {});
  await page.locator("h1").first().waitFor({ state: "visible", timeout: 20000 });
  return { prompts, reachedBrief, followUp: followUpShot };
}

const browser = await chromium.launch({ channel: "chrome" });
const consoleErrors = [];
const failedRequests = [];
// Browsers probe /favicon.ico on their own when a site has no icon; it is cosmetic, not a broken request.
const FAVICON_PROBE = /\/favicon\.ico$/;

function track(page) {
  page.on("console", (msg) => {
    if (msg.type() === "error" && !/Failed to load resource/.test(msg.text())) {
      consoleErrors.push(`${page.url()} :: ${msg.text()}`);
    }
  });
  page.on("pageerror", (err) => consoleErrors.push(`${page.url()} :: pageerror ${err.message}`));
  page.on("response", (response) => {
    const status = response.status();
    if (status >= 400 && !FAVICON_PROBE.test(new URL(response.url()).pathname)) {
      failedRequests.push({ page: page.url(), status, url: response.url() });
    }
  });
}

try {
  // ------------------------------------------------------------------ DESKTOP
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1.5,
    colorScheme: "light",
  });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
  const page = await ctx.newPage();
  track(page);

  // 1. Landing
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.locator("h1").first().waitFor({ state: "visible", timeout: 20000 });
  const landingTitle = await page.title();
  const h1 = (await page.locator("h1").first().innerText()).trim();
  check("Landing page loads", landingTitle.includes("ReqClarify") && h1.length > 5, `${landingTitle} | ${h1}`);
  check("Landing page has no horizontal overflow at 1440px", (await noOverflow(page)) <= 0, await noOverflow(page));
  await shot(page, "01-landing-desktop");
  await shot(page, "01b-landing-full", { fullPage: true });

  // 2. Describe step
  await page.goto(`${BASE}/workspace`, { waitUntil: "domcontentloaded" });
  await page.getByRole("textbox").first().waitFor({ state: "visible", timeout: 20000 });
  await page.getByRole("textbox").first().fill(HOME_INPUT);
  await shot(page, "02-describe-step");

  await page.getByRole("textbox").first().fill("too short");
  await page.getByRole("button", { name: /analyse request/i }).click();
  const shortMsg = page.getByText(/20 characters/i).first();
  const shortOk = await shortMsg
    .waitFor({ state: "visible", timeout: 8000 })
    .then(() => true)
    .catch(() => false);
  check("Too-short request shows a validation message", shortOk, shortOk ? await shortMsg.innerText() : "no message");

  // 3. Analyse a home automation request
  await page.getByRole("textbox").first().fill(HOME_INPUT);
  await page.getByRole("button", { name: /analyse request/i }).click();
  await analysisPanel(page).waitFor({ state: "visible", timeout: 20000 });
  const firstPrompt = await currentPrompt(page);
  const panelText = await analysisPanel(page).innerText();
  check(
    "Home automation request is classified as Home automation",
    /home automation/i.test(panelText),
    panelText.slice(0, 120).replace(/\n/g, " "),
  );
  check(
    "Clarify step asks a home-automation question",
    /light|fan|tank|motor|water|appliance|control/i.test(firstPrompt),
    firstPrompt,
  );
  await shot(page, "03-clarify-question");

  // 4. Answer until the brief opens
  const { prompts, reachedBrief, followUp } = await clarifyUntilBrief(page, { followUpShotName: "04-followup-question" });
  const briefUrl = page.url();
  check("Describe → Clarify → Brief completes", reachedBrief && briefUrl.includes("/brief?d="), briefUrl.slice(0, 80));
  check(
    "Answer-driven follow-up question appears",
    followUp || prompts.some((p) => /sensor|motor|tank full|low-water|level/i.test(p)),
    `${prompts.length} questions asked`,
  );

  // 5. Brief
  const briefTitle = (await page.locator("h1").first().innerText()).trim();
  const briefBody = await page.locator("body").innerText();
  check("Brief page renders the generated brief", /home automation/i.test(briefTitle), briefTitle);
  check(
    "Brief carries the original request and requirements",
    /water tank/i.test(briefBody) && /functional requirements/i.test(briefBody),
    briefTitle,
  );
  await page.waitForTimeout(500);
  await shot(page, "05-brief-top");
  await page.evaluate(() => window.scrollTo(0, Math.round(document.body.scrollHeight * 0.3)));
  await page.waitForTimeout(300);
  await shot(page, "06-brief-requirements");

  // Exports
  const downloads = {};
  for (const [label, re] of [
    ["md", /download \.md/i],
    ["json", /download \.json/i],
    ["pdf", /download final report \(pdf\)/i],
  ]) {
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 30000 }),
      page.getByRole("button", { name: re }).first().click(),
    ]);
    downloads[label] = { name: download.suggestedFilename(), path: await download.path() };
  }
  const pdfBytes = readFileSync(downloads.pdf.path);
  const jsonBrief = JSON.parse(readFileSync(downloads.json.path, "utf8"));
  check("Markdown export downloads", downloads.md.name.endsWith(".md"), downloads.md.name);
  check(
    "JSON export downloads and is valid",
    jsonBrief.domain?.id === "home-automation",
    `${downloads.json.name} · domain=${jsonBrief.domain?.id}`,
  );
  check(
    "PDF report downloads as a real PDF",
    pdfBytes.subarray(0, 4).toString("latin1") === "%PDF" && pdfBytes.byteLength > 1000,
    `${downloads.pdf.name} · ${pdfBytes.byteLength} bytes`,
  );

  // 6. Share link: create, copy, reopen
  await page.getByRole("button", { name: /create share link/i }).click();
  const shareField = page.getByLabel(/shareable link/i);
  await shareField.waitFor({ state: "visible", timeout: 20000 });
  const shareUrl = await shareField.inputValue();
  check("Share link is created", /^https?:\/\/.+\/b\/[A-Za-z0-9_-]{12}$/.test(shareUrl), shareUrl);

  await page.getByRole("button", { name: /copy link/i }).click();
  const copiedOk = await page
    .getByRole("button", { name: /^copied$/i })
    .first()
    .waitFor({ state: "visible", timeout: 5000 })
    .then(() => true)
    .catch(() => false);
  const clipboard = await page.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  check("Copy link copies the share URL", copiedOk && clipboard === shareUrl, `state=${copiedOk} clipboard matches=${clipboard === shareUrl}`);

  const expiryText = await page
    .getByText(/link stays active until/i)
    .first()
    .innerText()
    .catch(() => "");
  check("Share link shows its expiry date", expiryText.length > 10, expiryText);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await shot(page, "07-share-link-ready");

  const shared = await ctx.newPage();
  track(shared);
  await shared.goto(shareUrl, { waitUntil: "domcontentloaded" });
  await shared.locator("h1").first().waitFor({ state: "visible", timeout: 20000 });
  const sharedTitle = (await shared.locator("h1").first().innerText()).trim();
  // The field shows the absolute URL only after hydration, so wait for the value instead of reading it once.
  const sharedFieldOk = await expect(shared.getByLabel(/shareable link/i))
    .toHaveValue(shareUrl, { timeout: 10000 })
    .then(() => true)
    .catch(() => false);
  check("Shared link reopens the same brief", sharedTitle === briefTitle && sharedFieldOk, `${sharedTitle} · field shows link=${sharedFieldOk}`);
  await shot(shared, "08-shared-brief");
  await shared.close();

  // Unknown / malformed link
  const unknown = await ctx.newPage();
  track(unknown);
  await unknown.goto(`${BASE}/b/aaaaaaaaaaaa`, { waitUntil: "domcontentloaded" });
  const incompleteOk = await unknown
    .getByText(/this brief link is incomplete/i)
    .waitFor({ state: "visible", timeout: 15000 })
    .then(() => true)
    .catch(() => false);
  check("Unknown share link shows the incomplete state", incompleteOk, unknown.url());
  await shot(unknown, "09-link-unknown");
  await unknown.close();

  // Expired link: one throwaway expired row, removed again below
  const dbUrl = databaseUrl();
  if (dbUrl) {
    const id = `expcheck${Math.random().toString(36).slice(2, 7)}`.slice(0, 12).padEnd(12, "x");
    const client = new pg.Client({ connectionString: dbUrl });
    await client.connect();
    try {
      await client.query(
        `INSERT INTO public.brief_links (id, payload, domain_id, title, expires_at)
         VALUES ($1, $2, $3, $4, now() - interval '1 day')`,
        [id, "expired-payload", "general", "Expired production check"],
      );
      const expired = await ctx.newPage();
      track(expired);
      await expired.goto(`${BASE}/b/${id}`, { waitUntil: "domcontentloaded" });
      const expiredOk = await expired
        .getByText(/this share link has expired/i)
        .waitFor({ state: "visible", timeout: 15000 })
        .then(() => true)
        .catch(() => false);
      check("Expired share link shows the expired state", expiredOk, `/b/${id}`);
      await shot(expired, "10-link-expired");
      await expired.close();
    } finally {
      await client.query(`DELETE FROM public.brief_links WHERE id = $1`, [id]).catch(() => {});
      await client.end();
    }
  } else {
    check("Expired share link shows the expired state", false, "DATABASE_URL unavailable for the test row");
  }

  // 7. Ambiguous request → domain discovery
  const amb = await ctx.newPage();
  track(amb);
  await openAndAnalyse(amb, AMBIGUOUS_INPUT);
  const discoveryPrompt = await currentPrompt(amb);
  check("Ambiguous request asks which domain fits", /closest to what you want to build/i.test(discoveryPrompt), discoveryPrompt);
  const candidates = await amb.locator('section[aria-labelledby$="-prompt"] label').allInnerTexts();
  check("Discovery question lists domain candidates", candidates.length >= 2, candidates.map((c) => c.split("\n")[0]).join(" | "));
  await shot(amb, "11-domain-discovery");

  await amb.locator('label:has(input[type="radio"][value="ecommerce"])').click();
  await amb.waitForTimeout(700);
  const afterPickPanel = await analysisPanel(amb).innerText();
  const afterPickPrompt = await currentPrompt(amb);
  check(
    "Picking a domain re-analyses the request for that domain",
    /e-commerce/i.test(afterPickPanel) && !/closest to what you want to build/i.test(afterPickPrompt),
    afterPickPrompt,
  );
  await shot(amb, "12-domain-switched");
  await amb.close();

  await page.close();
  await ctx.close();

  // ------------------------------------------------------------------- MOBILE
  const mctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    colorScheme: "light",
  });
  const m = await mctx.newPage();
  track(m);
  await m.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await m.locator("h1").first().waitFor({ state: "visible", timeout: 20000 });
  check("Mobile landing has no horizontal overflow (390px)", (await noOverflow(m)) <= 0, await noOverflow(m));
  await shot(m, "13-mobile-landing");

  await openAndAnalyse(m, HOME_INPUT);
  check("Mobile clarify step has no horizontal overflow (390px)", (await noOverflow(m)) <= 0, await noOverflow(m));
  await shot(m, "14-mobile-clarify");

  const mobileRun = await clarifyUntilBrief(m);
  check("Mobile clarify → brief completes", m.url().includes("/brief?d="), m.url().slice(0, 60));
  check("Mobile brief has no horizontal overflow (390px)", (await noOverflow(m)) <= 0, await noOverflow(m));
  await shot(m, "15-mobile-brief");
  await mctx.close();

  // ------------------------------------------------------------------- TABLET
  const tctx = await browser.newContext({ viewport: { width: 768, height: 1024 }, deviceScaleFactor: 1 });
  const t = await tctx.newPage();
  track(t);
  await t.goto(`${BASE}/workspace`, { waitUntil: "domcontentloaded" });
  await t.getByRole("textbox").first().waitFor({ state: "visible", timeout: 20000 });
  check("Tablet workspace has no horizontal overflow (768px)", (await noOverflow(t)) <= 0, await noOverflow(t));
  await tctx.close();

  check(
    "No failed network requests",
    failedRequests.length === 0,
    failedRequests
      .slice(0, 3)
      .map((r) => `${r.status} ${r.url}`)
      .join(" || "),
  );
  check("No JavaScript errors in the browser console", consoleErrors.length === 0, consoleErrors.slice(0, 3).join(" || "));

  report.details = {
    failedRequests,
    landingTitle,
    briefTitle,
    shareUrl,
    shareExpiryText: expiryText,
    prompts,
    mobilePrompts: mobileRun.prompts,
    exports: {
      markdown: downloads.md.name,
      json: downloads.json.name,
      pdf: `${downloads.pdf.name} (${pdfBytes.byteLength} bytes)`,
    },
    consoleErrors,
  };
} catch (error) {
  report.errors.push(String(error?.stack ?? error));
  check("Verification run completed without an uncaught error", false, String(error?.message ?? error));
} finally {
  await browser.close();
  report.finishedAt = new Date().toISOString();
  report.passed = report.checks.filter((c) => c.ok).length;
  report.failed = report.checks.filter((c) => !c.ok).length;
  writeFileSync(REPORT, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`\n${report.passed} passed, ${report.failed} failed`);
  if (report.errors.length) console.log(report.errors.join("\n"));
  process.exit(report.failed > 0 ? 1 : 0);
}

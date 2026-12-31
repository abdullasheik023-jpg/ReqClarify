import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import {
  AMBIGUOUS_INPUT,
  analysisPanel,
  completeAllQuestions,
  currentPrompt,
  HOME_AUTOMATION_INPUT,
  openWorkspaceAndAnalyse,
  QUESTION_PROMPT,
} from "./support";

test.describe("clarification flow", () => {
  test("turns a home automation request into a downloadable brief", async ({ page }) => {
    await openWorkspaceAndAnalyse(page, HOME_AUTOMATION_INPUT);

    // Analysis names the domain and the detected appliances.
    const panel = analysisPanel(page);
    await expect(panel).toContainText(/home automation/i);
    await expect(panel).toContainText(/lights/i);

    // A clear request goes straight to domain questions, not a domain picker.
    const firstPrompt = await currentPrompt(page);
    expect(firstPrompt).not.toMatch(/closest to what you want to build/i);

    await completeAllQuestions(page);
    await page.waitForURL(/\/brief\?d=/);

    await expect(page.getByRole("heading", { level: 1 })).toContainText(/home automation/i);
    await expect(page.getByText(/original request:/i).first()).toContainText(/water tank/i);
    await expect(
      page.getByRole("heading", { name: "Functional requirements", exact: true }),
    ).toBeVisible();

    // JSON export carries the conversation-derived brief.
    const [jsonDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /download \.json/i }).click(),
    ]);
    expect(jsonDownload.suggestedFilename()).toMatch(/\.json$/);
    const jsonPath = await jsonDownload.path();
    const brief = JSON.parse(readFileSync(jsonPath!, "utf8"));

    expect(brief.version).toBe(2);
    expect(brief.domain.id).toBe("home-automation");
    expect(brief.originalRequest).toContain("water tank");
    expect(brief.meta.questionsAnswered).toBeGreaterThan(0);
    expect(brief.functionalRequirements.length).toBeGreaterThan(2);

    const briefText = JSON.stringify(brief).toLowerCase();
    expect(briefText).not.toMatch(/shopping cart|payroll|patient records|hipaa/);

    // Markdown and PDF downloads.
    const [mdDownload] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /download \.md/i }).click(),
    ]);
    expect(mdDownload.suggestedFilename()).toMatch(/\.md$/);

    const [pdfDownload] = await Promise.all([
      page.waitForEvent("download", { timeout: 25_000 }),
      page.getByRole("button", { name: /download final report \(pdf\)/i }).click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toMatch(/\.pdf$/);
    const pdfPath = await pdfDownload.path();
    const pdf = readFileSync(pdfPath!);
    expect(pdf.byteLength).toBeGreaterThan(1000);
    expect(pdf.subarray(0, 4).toString("latin1")).toBe("%PDF");
    await expect(page.getByText(/pdf report downloaded/i)).toBeVisible();
  });

  test("asks which domain fits when the request is ambiguous, then follows the pick", async ({
    page,
  }) => {
    await openWorkspaceAndAnalyse(page, AMBIGUOUS_INPUT);

    const firstPrompt = await currentPrompt(page);
    expect(firstPrompt).toMatch(/closest to what you want to build/i);

    const ecommerceOption = page.locator('label:has(input[type="radio"][value="ecommerce"])');
    await expect(ecommerceOption).toBeVisible();
    await expect(ecommerceOption).toContainText(/e-commerce/i);
    await ecommerceOption.click();

    // Picking re-runs the analysis with that domain and removes the picker.
    await expect(analysisPanel(page)).toContainText(/e-commerce/i);
    await expect(page.locator(QUESTION_PROMPT).first()).not.toHaveText(
      /closest to what you want to build/i,
    );

    await completeAllQuestions(page);
    await page.waitForURL(/\/brief\?d=/);

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /download \.json/i }).click(),
    ]);
    const brief = JSON.parse(readFileSync((await download.path())!, "utf8"));
    expect(brief.domain.id).toBe("ecommerce");
    expect(brief.domain.label).toBe("E-commerce");
    expect(JSON.stringify(brief.functionalRequirements)).not.toMatch(
      /patient records|appointment scheduling/i,
    );
  });

  test("keeps questions and brief after skipping every question", async ({ page }) => {
    await openWorkspaceAndAnalyse(page, HOME_AUTOMATION_INPUT);

    const progress = await page.getByText(/Question \d+ of \d+/).first().innerText();
    const total = Number(progress.match(/of (\d+)/)![1]);
    expect(total).toBeGreaterThan(0);

    for (let index = 0; index < total; index += 1) {
      const skip = page.getByRole("button", { name: /not sure/i });
      await expect(skip).toBeEnabled();
      await skip.click();
      if (index < total - 1) {
        await expect(page.getByText(`Question ${index + 2} of ${total}`)).toBeVisible();
      }
    }

    await page.waitForURL(/\/brief\?d=/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/home automation/i);
    await expect(page.getByRole("heading", { name: /open questions/i })).toBeVisible();

    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name: /download \.json/i }).click(),
    ]);
    const brief = JSON.parse(readFileSync((await download.path())!, "utf8"));
    expect(brief.meta.questionsAnswered).toBe(0);
    expect(brief.meta.questionsAsked).toBeGreaterThan(0);
    expect(brief.openQuestions.length).toBeGreaterThan(0);
  });

  test("shows a helpful message for a request that is too short", async ({ page }) => {
    await page.goto("/workspace");
    await page.getByRole("textbox").first().fill("too short");
    await page.getByRole("button", { name: /analyse request/i }).click();

    await expect(page.getByText(/add a little more detail/i)).toBeVisible();
    await expect(page).toHaveURL(/\/workspace$/);
  });
});

import { expect, test } from "@playwright/test";
import { completeAllQuestions, HOME_AUTOMATION_INPUT, openWorkspaceAndAnalyse } from "./support";

test.use({ viewport: { width: 375, height: 720 }, hasTouch: true });

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

test("home, workspace and brief stay usable on a phone viewport", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await openWorkspaceAndAnalyse(page, HOME_AUTOMATION_INPUT);
  await expectNoHorizontalOverflow(page);

  await completeAllQuestions(page);
  await page.waitForURL(/\/brief\?d=/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const pdfButton = page.getByRole("button", { name: /download final report \(pdf\)/i });
  await expect(pdfButton).toBeVisible();
  const box = await pdfButton.boundingBox();
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(36);
});

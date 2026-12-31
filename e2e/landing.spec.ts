import { expect, test } from "@playwright/test";

test.describe("landing page", () => {
  test("presents the product and routes into the workspace", async ({ page }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));

    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const workspaceLink = page.locator('header a[href="/workspace"]').first();
    await expect(workspaceLink).toBeVisible();
    await workspaceLink.click();

    await expect(page).toHaveURL(/\/workspace$/);
    await expect(page.getByRole("button", { name: /analyse request/i })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("fits a phone screen without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
});

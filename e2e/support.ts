import { expect, type Page } from "@playwright/test";

export const HOME_AUTOMATION_INPUT =
  "I want to build a home automation system to control lights and fans from my phone and monitor the water tank with alerts";

/** Healthcare and e-commerce both score close for this request, so the app asks. */
export const AMBIGUOUS_INPUT = "A pharmacy app where patients order medicine with a cart and checkout";

export const QUESTION_PROMPT = 'section[aria-labelledby$="-prompt"] h2';

export function analysisPanel(page: Page) {
  return page.getByRole("complementary", { name: /analysis of your request/i });
}

export async function currentPrompt(page: Page): Promise<string> {
  const heading = page.locator(QUESTION_PROMPT).first();
  await expect(heading).toBeVisible();
  return (await heading.innerText()).trim();
}

export async function openWorkspaceAndAnalyse(page: Page, input: string) {
  await page.goto("/workspace");
  await page.getByRole("textbox").first().fill(input);
  await page.getByRole("button", { name: /analyse request/i }).click();
  await expect(analysisPanel(page)).toBeVisible();
  await expect(page.locator(QUESTION_PROMPT).first()).toBeVisible();
}

export async function answerWithFirstOption(page: Page) {
  const scope = page.locator('section[aria-labelledby$="-prompt"]');
  // Options are styled labels wrapping visually hidden inputs, so click the label like a user would.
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

  const textInput = scope.locator('input[type="text"], input:not([type])').first();
  if ((await textInput.count()) > 0) {
    await textInput.fill("Pilot within 8 weeks");
    return;
  }

  throw new Error("No answerable control found on the question card");
}

/**
 * Answers every question with its first option until the brief is generated.
 * Handles the domain discovery question, which swaps the question list in place.
 */
export async function completeAllQuestions(page: Page, maxSteps = 14): Promise<number> {
  let answered = 0;

  for (let step = 0; step < maxSteps; step += 1) {
    const promptBefore = await currentPrompt(page);
    await answerWithFirstOption(page);
    // Let any follow-up refresh settle before deciding what comes next.
    await page.waitForTimeout(400);

    const promptAfter = await currentPrompt(page).catch(() => promptBefore);
    if (promptAfter !== promptBefore) continue;

    const generate = page.getByRole("button", { name: /generate brief/i });
    const next = page.getByRole("button", { name: /^next$/i });
    const isLast = (await generate.count()) > 0;
    const submit = isLast ? generate : next;

    await expect(submit).toBeEnabled();
    await submit.click();
    answered += 1;

    if (isLast) break;
    await page.waitForTimeout(250);
  }

  return answered;
}

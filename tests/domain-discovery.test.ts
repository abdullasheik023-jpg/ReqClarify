import { describe, expect, it } from "vitest";
import { detectDomain, DOMAIN_QUESTION_ID } from "@/lib/engine/domains";
import { LIMITS } from "@/lib/engine/limits";
import { ruleBasedEngine } from "@/lib/engine/rules-engine";
import { briefSchema, type Answers } from "@/lib/engine/schemas";

/** Healthcare (patients) and e-commerce (cart) score close enough to ask. */
const AMBIGUOUS_INPUT =
  "A pharmacy app where patients order medicine with a cart and checkout";
/** One loose match (social: "comments") that is worth confirming with the user. */
const WEAK_INPUT = "A news website where readers can leave comments";
/** A clearly detected domain. */
const CONFIDENT_INPUT =
  "I want to build a home automation system to control lights and fans from my phone and monitor the water tank with alerts";

function pickDomain(domainId: string): Answers {
  return { [DOMAIN_QUESTION_ID]: { kind: "choice", values: [domainId] } };
}

function questionText(questions: { prompt: string; options?: { label: string; hint?: string }[] }[]): string {
  return questions
    .map((q) => `${q.prompt} ${(q.options ?? []).map((o) => `${o.label} ${o.hint ?? ""}`).join(" ")}`)
    .join(" | ")
    .toLowerCase();
}

describe("domain discovery", () => {
  it("flags a request that fits two domains and asks which one first", async () => {
    const detection = detectDomain(AMBIGUOUS_INPUT);
    expect(detection.domain.id).toBe("healthcare");
    expect(detection.info.ambiguous).toBe(true);
    expect((detection.info.candidates ?? []).map((c) => c.id)).toEqual(
      expect.arrayContaining(["healthcare", "ecommerce"]),
    );

    const plan = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT);
    expect(plan.analysis.domain.ambiguous).toBe(true);
    expect(plan.questions[0].id).toBe(DOMAIN_QUESTION_ID);
    expect(plan.questions[0].field).toBe("domain");
    expect(plan.questions[0].kind).toBe("single");
    expect(plan.questions[0].options?.map((option) => option.value)).toEqual(
      expect.arrayContaining(["ecommerce", "healthcare", "general"]),
    );
  });

  it("does not let the discovery question eat into the base question budget", async () => {
    const plan = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT);
    const core = plan.questions.filter((q) => q.id !== DOMAIN_QUESTION_ID);
    expect(core.length).toBeGreaterThanOrEqual(4);
    expect(core.length).toBeLessThanOrEqual(LIMITS.maxQuestions + LIMITS.maxFollowUps);
    expect(plan.questions.length).toBeLessThanOrEqual(
      LIMITS.maxQuestions + LIMITS.maxFollowUps + 1,
    );
  });

  it("asks for confirmation on a loose single-domain match", async () => {
    const plan = await ruleBasedEngine.analyze(WEAK_INPUT);
    expect(plan.analysis.domain.ambiguous).toBe(true);
    expect(plan.analysis.domain.candidates).toHaveLength(1);
    expect(plan.questions[0].id).toBe(DOMAIN_QUESTION_ID);
    const values = plan.questions[0].options?.map((option) => option.value) ?? [];
    expect(values).toContain("social");
    expect(values).toContain("general");
  });

  it("does not ask when the domain is clear", async () => {
    const plan = await ruleBasedEngine.analyze(CONFIDENT_INPUT);
    expect(plan.analysis.domain.id).toBe("home-automation");
    expect(plan.analysis.domain.ambiguous).toBe(false);
    expect(plan.questions.some((q) => q.id === DOMAIN_QUESTION_ID)).toBe(false);
  });

  it("re-runs the analysis with the picked domain and drops the discovery question", async () => {
    const ecommerce = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT, pickDomain("ecommerce"));
    expect(ecommerce.analysis.domain.id).toBe("ecommerce");
    expect(ecommerce.analysis.domain.ambiguous).toBe(false);
    expect(ecommerce.questions.some((q) => q.id === DOMAIN_QUESTION_ID)).toBe(false);

    const ecommerceText = questionText(ecommerce.questions);
    expect(ecommerceText).toMatch(/store|customers|payment|inventory|shipping|cart/);
    expect(ecommerceText).not.toMatch(/hipaa|patient records|clinical/);

    const healthcare = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT, pickDomain("healthcare"));
    expect(healthcare.analysis.domain.id).toBe("healthcare");
    const healthcareText = questionText(healthcare.questions);
    expect(healthcareText).toMatch(/patient|privacy|compliance|clinical|clinic|records/);
    expect(healthcareText).not.toMatch(/payment provider|shipping|inventory/);
  });

  it("keeps the questions general when the user says none of the options fit", async () => {
    const plan = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT, pickDomain("general"));
    expect(plan.analysis.domain.id).toBe("general");
    expect(plan.analysis.domain.ambiguous).toBe(false);
    expect(plan.questions.some((q) => q.id === DOMAIN_QUESTION_ID)).toBe(false);
    expect(plan.questions.length).toBeGreaterThan(0);
  });

  it("ignores domain values that are not real domains", async () => {
    const answers: Answers = {
      [DOMAIN_QUESTION_ID]: { kind: "choice", values: ["not-a-domain"] },
    };
    const plan = await ruleBasedEngine.analyze(AMBIGUOUS_INPUT, answers);
    expect(plan.analysis.domain.id).toBe("healthcare");
    expect(plan.analysis.domain.ambiguous).toBe(true);
  });

  it("builds the brief with the picked domain instead of the provisional guess", async () => {
    const brief = await ruleBasedEngine.generateBrief({
      input: AMBIGUOUS_INPUT,
      answers: pickDomain("healthcare"),
    });
    expect(briefSchema.safeParse(brief).success).toBe(true);
    expect(brief.domain.id).toBe("healthcare");
    expect(brief.domain.label).toBe("Healthcare");
    const text = JSON.stringify(brief).toLowerCase();
    expect(text).not.toMatch(/shopping cart & checkout|shipping options/);
  });

  it("still produces a valid brief when the discovery question is skipped", async () => {
    const answers: Answers = { [DOMAIN_QUESTION_ID]: { kind: "skipped" } };
    const brief = await ruleBasedEngine.generateBrief({ input: AMBIGUOUS_INPUT, answers });
    expect(briefSchema.safeParse(brief).success).toBe(true);
    expect(brief.originalRequest).toContain("pharmacy app where patients order medicine");
    expect(brief.meta.questionsAsked).toBeGreaterThan(0);
    expect(["healthcare", "ecommerce"]).toContain(brief.domain.id);
  });

  it("never puts the domain pick itself into the brief", async () => {
    const brief = await ruleBasedEngine.generateBrief({
      input: AMBIGUOUS_INPUT,
      answers: pickDomain("healthcare"),
    });
    const text = JSON.stringify(brief).toLowerCase();
    expect(text).not.toContain("which of these is closest");
    expect(text).not.toContain("q-domain");
  });
});

import { describe, expect, it } from "vitest";
import { encodeBrief, decodeBrief } from "@/lib/brief-codec";
import { buildPdfReport } from "@/lib/export/pdf";
import { briefToMarkdown } from "@/lib/export/markdown";
import { LIMITS } from "@/lib/engine/limits";
import { briefSchema, type Answers, type RawAnswer } from "@/lib/engine/schemas";
import { SAMPLE_REQUESTS } from "@/lib/samples";
import { makeBrief, makePlan } from "./helpers";

const EXTRA_INPUTS = [
  "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀😀",
  "我们需要一个患者管理系统 医生和护士需要查看病历 预约和提醒 还要保护隐私和安全",
  "Build a \u0000 system with <script>alert(1)</script> & \"quotes\" -- 50% < 100% > 0",
  "Line one.\nLine two.\nLine three.\n" + "word ".repeat(350),
];

function answersFrom(plan: ReturnType<typeof makePlan>, mode: "first" | "all" | "other" | "text" | "mixed"): Answers {
  const answers: Answers = {};
  for (const question of plan.questions) {
    let answer: RawAnswer;
    if (question.kind === "text") {
      answer = { kind: "text", text: "Custom detail with <b>tags</b>, émojis 😀 and a very long tail " + "x".repeat(300) };
    } else if (mode === "first") {
      answer = { kind: "choice", values: [question.options?.[0]?.value ?? "none"] };
    } else if (mode === "all") {
      answer = { kind: "choice", values: (question.options ?? []).map((option) => option.value) };
    } else if (mode === "other") {
      answer = { kind: "choice", values: [], other: "A custom option that the engine has never seen before" };
    } else if (mode === "mixed") {
      answer = { kind: "choice", values: ["none", question.options?.[0]?.value ?? "x"], other: "Mixed selection" };
    } else {
      answer = { kind: "text", text: "typed answer" };
    }
    answers[question.id] = answer;
  }
  return answers;
}

describe("QA fuzz pass", () => {
  it("handles every sample across answer patterns without crashing or overflowing", () => {
    const issues: string[] = [];
    for (const sample of SAMPLE_REQUESTS) {
      const plan = makePlan(sample.text);
      expect(plan.questions.length).toBeGreaterThan(0);
      expect(plan.questions.length).toBeLessThanOrEqual(LIMITS.maxQuestions);
      for (const mode of ["none", "first", "all", "other", "text", "mixed"] as const) {
        const answers: Answers = mode === "none" ? {} : answersFrom(plan, mode);
        const { brief } = makeBrief(sample.text, answers);
        const parsed = briefSchema.safeParse(brief);
        if (!parsed.success) issues.push(`${sample.id}/${mode}: schema invalid`);
        const encoded = encodeBrief(brief);
        if (encoded.length > LIMITS.maxEncodedBrief) issues.push(`${sample.id}/${mode}: encoded ${encoded.length}`);
        if (!decodeBrief(encoded)) issues.push(`${sample.id}/${mode}: decode failed`);
        const all = JSON.stringify(brief);
        const bad = all.match(/\ba (e-commerce|education|api|automation|internal tool|online)\b/gi);
        if (bad) issues.push(`${sample.id}/${mode}: grammar ${[...new Set(bad)].join(",")}`);
        if (mode === "all") {
          const pdf = buildPdfReport(brief);
          if (pdf.violations.length) issues.push(`${sample.id}/${mode}: pdf ${pdf.violations.slice(0, 2).join(" | ")}`);
          if (!pdf.doc.output("blob") || pdf.doc.output("blob").size < 1000) issues.push(`${sample.id}/${mode}: empty pdf`);
          if (!briefToMarkdown(brief).includes(brief.title)) issues.push(`${sample.id}/${mode}: md missing title`);
        }
      }
    }
    expect(issues).toEqual([]);
  });

  it("handles extreme inputs and tampered answer shapes", () => {
    const issues: string[] = [];
    for (const input of EXTRA_INPUTS) {
      const plan = makePlan(input);
      expect(plan.questions.length).toBeGreaterThan(0);
      const { brief } = makeBrief(input, {});
      if (!briefSchema.safeParse(brief).success) issues.push("schema invalid for " + input.slice(0, 20));
      const pdf = buildPdfReport(brief);
      if (pdf.violations.length) issues.push("pdf violation for " + input.slice(0, 20) + ": " + pdf.violations[0]);
      const encoded = encodeBrief(brief);
      if (!decodeBrief(encoded)) issues.push("decode failed for " + input.slice(0, 20));
      if (encoded.length > LIMITS.maxEncodedBrief) issues.push("encoded too long " + encoded.length);
    }
    const plan = makePlan(SAMPLE_REQUESTS[0].text);
    const tampered: Answers = {};
    for (const q of plan.questions) {
      tampered[q.id] =
        q.kind === "text"
          ? { kind: "text", text: "<img src=x onerror=alert(1)> \u0000 " + "y".repeat(550) }
          : { kind: "choice", values: ["<svg/onload=alert(1)>", "not-a-real-option"], other: "<script>alert(2)</script>" };
    }
    for (let i = 0; i < 500; i++) tampered["unknown-" + i] = { kind: "text", text: "z".repeat(100) };
    const { brief } = makeBrief(SAMPLE_REQUESTS[0].text, tampered);
    expect(briefSchema.safeParse(brief).success).toBe(true);
    const encoded = encodeBrief(brief);
    expect(encoded.length).toBeLessThanOrEqual(LIMITS.maxEncodedBrief);
    const pdf = buildPdfReport(brief);
    if (pdf.violations.length) issues.push("tampered pdf: " + pdf.violations[0]);
    expect(issues).toEqual([]);
  });

  it("never attributes a feature-derived metric as stated input", () => {
    const { brief } = makeBrief(SAMPLE_REQUESTS[2].text, {});
    for (const metric of brief.successMetrics) {
      if (metric.metric !== "Stated success measure") {
        expect(metric.source).not.toBe("input");
      }
    }
  });
});

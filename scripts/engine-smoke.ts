import { analyzeInput } from "../lib/engine/analyzer";
import { buildBrief } from "../lib/engine/brief-builder";
import { buildQuestions } from "../lib/engine/questions";
import { RULE_ENGINE_INFO } from "../lib/engine/rules-engine";
import type { Answers } from "../lib/engine/schemas";
import { SAMPLE_REQUESTS } from "../lib/samples";

const extra = [
  "I want an app for my business",
  "Build an internal dashboard for our support team of 8 to track customer tickets. It must be fast, accessible (WCAG), handle 50,000 tickets, and connect to our existing Salesforce CRM. We need SSO login, reporting, and search. Deadline is end of Q2, budget under $30k, built with Next.js and Postgres. Success means reducing response time by 30%.",
];

function show(label: string, input: string, answers: Answers) {
  const analysis = analyzeInput(input);
  const questions = buildQuestions(analysis);
  const brief = buildBrief({ analysis, questions, answers, engine: RULE_ENGINE_INFO });
  console.log("\n==================", label, "==================");
  console.log("specificity:", analysis.specificity, "| words:", analysis.wordCount, "| platform:", analysis.platform.label);
  console.log("features:", analysis.features.map((f) => f.name).join(", ") || "-");
  console.log("constraints:", analysis.constraints.map((c) => `${c.label}=${c.value}`).join("; ") || "-");
  console.log("findings:", analysis.findings.map((f) => `${f.id}:${f.status}`).join(" "));
  console.log("questions:", questions.map((q) => `${q.dimension}(${q.kind}) opts=${q.options?.length ?? 0}`).join(" | "));
  console.log("--- BRIEF ---");
  console.log("TITLE:", brief.title);
  console.log("OVERVIEW:", brief.overview);
  console.log("PROBLEM:", brief.problem.source, "|", brief.problem.statement);
  console.log("USERS:", brief.targetUsers.map((u) => `${u.name} [${u.needs.join(" / ")}]`).join(" || "));
  console.log("FRs:");
  for (const fr of brief.functionalRequirements) console.log("  ", fr.id, fr.title, "|", fr.priority, "|", fr.source, "|", fr.detail);
  console.log("NFRs:");
  for (const nfr of brief.nonFunctionalRequirements) console.log("  ", nfr.id, nfr.title, "|", nfr.source);
  console.log("CONSTRAINTS:");
  for (const c of brief.constraints) console.log("  ", c.label, "|", c.source, "|", c.value);
  console.log("OUTCOMES:", brief.expectedOutcomes.source, "|", brief.expectedOutcomes.summary, "| measures:", brief.expectedOutcomes.measures.join(" / "));
  console.log("ASSUMPTIONS:", brief.assumptions.map((a) => `${a.dimension}: ${a.statement}`).join("\n   "));
  console.log("OPEN:", brief.openQuestions.join(" || "));
}

const analysis1 = analyzeInput(SAMPLE_REQUESTS[0].text);
const questions1 = buildQuestions(analysis1);
console.log(
  "Q1 prompts:\n" +
    questions1.map((q) => `- [${q.dimension}/${q.kind}] ${q.prompt} :: ${(q.options ?? []).map((o) => o.value).join(",")}`).join("\n"),
);
const answers1: Answers = {
  "q-platform": { kind: "choice", values: ["web-app"] },
  "q-features": { kind: "choice", values: ["notifications", "accounts"], other: "loyalty points" },
  "q-accounts": { kind: "choice", values: ["staff"] },
  "q-outcomes": { kind: "choice", values: ["grow-revenue"] },
  "q-constraints": { kind: "text", text: "Launch in 6 weeks, budget around $8k, built with Next.js. Must comply with GDPR." },
  "q-scope": { kind: "choice", values: ["mvp"] },
};
show("Sample 1 answered", SAMPLE_REQUESTS[0].text, answers1);
show("Sample 2 skipped", SAMPLE_REQUESTS[1].text, {});
show("Sample 3 unanswered", SAMPLE_REQUESTS[2].text, {});
show("Very vague", extra[0], {});
show("Detailed", extra[1], {});
show("Tampered answers", SAMPLE_REQUESTS[0].text, {
  "q-platform": { kind: "choice", values: ["<bad>"], other: "smartwatch app" },
  "q-accounts": { kind: "choice", values: ["nonsense"] },
  "unknown-id": { kind: "text", text: "hello" },
});

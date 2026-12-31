import { analyzeInput } from "../lib/engine/analyzer";
import { buildBrief } from "../lib/engine/brief-builder";
import { buildQuestions } from "../lib/engine/questions";
import { RULE_ENGINE_INFO } from "../lib/engine/rules-engine";
import type { Answers } from "../lib/engine/schemas";
import { SAMPLE_REQUESTS } from "../lib/samples";

function show(label: string, input: string, answers: Answers) {
  const analysis = analyzeInput(input);
  const questions = buildQuestions(analysis);
  const brief = buildBrief({ analysis, questions, answers, engine: RULE_ENGINE_INFO });
  console.log("\n==================", label, "==================");
  console.log("domain:", analysis.domain.label, "| specificity:", analysis.specificity, "| words:", analysis.wordCount);
  console.log("features:", analysis.features.map((f) => f.name).join(", ") || "-");
  console.log("findings:", analysis.findings.map((f) => `${f.id}:${f.status}`).join(" "));
  console.log("questions:", questions.map((q) => `${q.id}(${q.kind})`).join(" | "));
  console.log("TITLE:", brief.title);
  console.log("USERS:", brief.targetUsers.map((u) => u.name).join(", "));
  console.log("FRs:", brief.functionalRequirements.map((fr) => `${fr.id} ${fr.title}`).join(" | "));
  console.log("NFRs:", brief.nonFunctionalRequirements.map((nfr) => `${nfr.id} ${nfr.title}`).join(" | "));
  console.log("CONSTRAINTS:", brief.constraints.map((c) => `${c.label}:${c.source}`).join(" | "));
  console.log("METRICS:", brief.successMetrics.map((m) => m.metric).join(" | "));
  console.log("COMPLETENESS:", brief.completeness.score, brief.completeness.summary);
}

for (const sample of SAMPLE_REQUESTS) {
  const analysis = analyzeInput(sample.text);
  const questions = buildQuestions(analysis);
  const answers: Answers = {};
  for (const question of questions) {
    if (question.kind === "text") {
      answers[question.id] = { kind: "skipped" };
    } else if (question.options && question.options.length > 0) {
      answers[question.id] = { kind: "choice", values: [question.options[0].value] };
    }
  }
  show(sample.label, sample.text, answers);
}

show("Home automation unanswered", SAMPLE_REQUESTS[0].text, {});
show("Tampered answers", SAMPLE_REQUESTS[0].text, {
  "q-ha-hardware": { kind: "choice", values: ["<bad>"] },
  "unknown-id": { kind: "text", text: "hello" },
});

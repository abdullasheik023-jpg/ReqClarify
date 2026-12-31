import { describe, expect, it } from "vitest";
import { briefToJson, briefToMarkdown, briefFileName } from "@/lib/export/markdown";
import { briefSchema, type Answers } from "@/lib/engine/schemas";
import { HOME_AUTOMATION_INPUT, briefText, frTitles, makeBrief } from "./helpers";

const fullAnswers: Answers = {
  "q-ha-access": { kind: "choice", values: ["owner", "family"] },
  "q-ha-rules": { kind: "choice", values: ["scheduled", "tank-automation"] },
  "q-ha-tank": { kind: "choice", values: ["live-level", "auto-cutoff"] },
  "q-ha-alert-channel": { kind: "choice", values: ["push", "sms"] },
  "q-ha-hardware": { kind: "choice", values: ["wifi-relays", "water-sensor"] },
  "q-ha-safety": { kind: "choice", values: ["manual-override", "overflow"] },
  "q-ha-constraints": {
    kind: "text",
    text: "Budget around $500, install within 2 months, must use existing Wi-Fi router.",
  },
};

describe("brief building from clarification answers", () => {
  it("maps answers to traceable requirements and keeps the domain context", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT, fullAnswers);
    expect(() => briefSchema.parse(brief)).not.toThrow();

    const titles = frTitles(brief);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Scheduled device control",
        "Tank-level automation",
        "Live water-level display",
        "Automatic motor cutoff",
        "In-app push notifications",
        "SMS alerts",
        "Household roles & permissions",
      ]),
    );

    const answerRequirements = brief.functionalRequirements.filter((item) => item.source === "answer");
    expect(answerRequirements.length).toBeGreaterThanOrEqual(6);
    for (const item of answerRequirements) {
      expect(item.trace).toMatch(/^Clarification answer/);
    }

    expect(brief.targetUsers.map((user) => user.name)).toEqual(
      expect.arrayContaining(["Homeowners", "Family members"]),
    );
    expect(brief.targetUsers.every((user) => user.source === "answer")).toBe(true);

    const nfrTitles = brief.nonFunctionalRequirements.map((item) => item.title);
    expect(nfrTitles).toEqual(expect.arrayContaining(["Manual override", "Overflow and dry-run protection"]));
    expect(nfrTitles).not.toContain("Electrical safety");

    const hardware = brief.constraints.find((item) => item.label === "Hardware");
    expect(hardware?.source).toBe("answer");
    expect(hardware?.value).toMatch(/Wi-Fi smart switches/);
    expect(brief.constraints.find((item) => item.label === "Connectivity")?.source).toBe("answer");
    expect(brief.constraints.find((item) => item.label === "Budget")?.value).toMatch(/500/);
    expect(brief.constraints.find((item) => item.label === "Timeline")?.value).toMatch(/2 months/);

    expect(brief.technology.items.some((item) => item.label === "Switching hardware" && item.source === "answer")).toBe(true);
    expect(brief.technology.items.some((item) => item.label === "Controller or hub")).toBe(false);
    expect(brief.integrations.map((item) => item.name)).toEqual(
      expect.arrayContaining(["Push notification service", "SMS gateway", "Water-level sensor"]),
    );

    const text = briefText(brief);
    expect(text).not.toMatch(/\bpayments?\b/);
    expect(text).not.toMatch(/\bbookings?\b/);
    expect(text).not.toMatch(/\bpartners?\b|\bsuppliers?\b|\bsales\b/);
  });

  it("records skipped questions as open questions and assumptions instead of guessing", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT, {
      "q-ha-hardware": { kind: "skipped" },
      "q-ha-constraints": { kind: "skipped" },
    });
    expect(brief.openQuestions).toContain("What hardware and connectivity should the system use?");
    expect(brief.openQuestions).toContain("What constraints should the brief respect?");
    expect(brief.assumptions.some((item) => /You skipped/.test(item.statement))).toBe(true);
    expect(brief.constraints.find((item) => item.label === "Hardware")?.source).toBe("unspecified");
  });

  it("ignores tampered answer values rather than trusting them", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT, {
      "q-ha-hardware": { kind: "choice", values: ["<script>alert(1)</script>"] },
      "unknown-question": { kind: "text", text: "injected requirement" },
    });
    expect(briefText(brief)).not.toContain("injected requirement");
    expect(briefText(brief)).not.toContain("<script");
    expect(briefText(brief)).not.toContain("alert(1)");
    expect(brief.constraints.find((item) => item.label === "Hardware")?.source).toBe("unspecified");
  });

  it("never presents assumptions as confirmed facts", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT, {});
    for (const nfr of brief.nonFunctionalRequirements) {
      if (nfr.source === "assumed") {
        expect(nfr.trace).toMatch(/confirm it applies/i);
        expect(brief.assumptions.some((assumption) => assumption.statement.includes(nfr.title))).toBe(true);
      }
    }
    for (const constraint of brief.constraints) {
      if (constraint.source === "unspecified") {
        expect(constraint.value).toMatch(/^Not specified/i);
      }
    }
    expect(brief.assumptions.every((item) => item.kind === "inferred" || item.kind === "assumption")).toBe(true);
    expect(brief.assumptions.some((item) => item.dimension === "problem" && item.kind === "inferred")).toBe(true);
  });

  it("exports consistent Markdown and JSON", () => {
    const { brief } = makeBrief(HOME_AUTOMATION_INPUT, fullAnswers);
    const markdown = briefToMarkdown(brief);
    const json = JSON.parse(briefToJson(brief));

    expect(json).toEqual(brief);
    for (const heading of [
      "## 1. Project overview",
      "## 2. Problem statement",
      "## 3. Target users",
      "## 4. Functional requirements",
      "## 5. Non-functional requirements",
      "## 6. Technology and platform",
      "### Integrations and dependencies",
      "## 7. Constraints",
      "## 8. Expected outcomes",
      "## 9. Success metrics",
      "## 10. Assumptions",
      "## 11. Open questions",
      "## 12. Requirement completeness summary",
    ]) {
      expect(markdown).toContain(heading);
    }
    for (const requirement of brief.functionalRequirements) {
      expect(markdown).toContain(requirement.id);
      expect(markdown).toContain(requirement.title);
    }
    expect(markdown).toContain(brief.title);
    expect(briefFileName(brief, "md")).toBe("smart-ai-home-automation-system-brief.md");
    expect(briefFileName(brief, "json")).toBe("smart-ai-home-automation-system-brief.json");
    expect(markdown.toLowerCase()).not.toMatch(/\bpayment|booking|partner|supplier|sales\b/);
  });
});

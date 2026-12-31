import { describe, expect, it } from "vitest";
import { buildPdfReport, pdfFileName, pdfSafeText } from "@/lib/export/pdf";
import { briefSchema, type ProjectBrief } from "@/lib/engine/schemas";
import { HOME_AUTOMATION_INPUT, makeBrief } from "./helpers";

function cloneBrief(brief: ProjectBrief): ProjectBrief {
  return JSON.parse(JSON.stringify(brief)) as ProjectBrief;
}

function pdfHeader(result: ReturnType<typeof buildPdfReport>): string {
  const bytes = new Uint8Array(result.doc.output("arraybuffer") as ArrayBuffer);
  return new TextDecoder().decode(bytes.slice(0, 5));
}

function byteLength(result: ReturnType<typeof buildPdfReport>): number {
  return (result.doc.output("arraybuffer") as ArrayBuffer).byteLength;
}

describe("PDF final report", () => {
  const { brief } = makeBrief(HOME_AUTOMATION_INPUT);
  const result = buildPdfReport(brief);
  const log = result.textLog.join("\n");

  it("generates a real PDF file with a meaningful filename", () => {
    expect(result.fileName).toBe("ReqClarify_Smart_AI_Home_Automation_Report.pdf");
    expect(pdfFileName(brief)).toBe("ReqClarify_Smart_AI_Home_Automation_Report.pdf");
    expect(pdfHeader(result)).toBe("%PDF-");
    expect(byteLength(result)).toBeGreaterThan(10_000);
    expect(result.doc.output("arraybuffer")).toBeInstanceOf(ArrayBuffer);
  });

  it("is a multi-page A4 report with consistent page furniture", () => {
    expect(result.pageCount).toBeGreaterThanOrEqual(3);
    expect(log).toContain("ReqClarify");
    expect(log).toContain(`Page 2 of ${result.pageCount}`);
    expect(log).toContain(`Page ${result.pageCount} of ${result.pageCount}`);
    expect(log).toContain("project brief - confidential");
    expect(result.violations).toEqual([]);
  });

  it("contains the cover details and report metadata", () => {
    expect(log).toContain("ReqClarify");
    expect(log).toContain("PROJECT BRIEF & REQUIREMENTS REPORT");
    expect(log).toContain(brief.title);
    expect(log).toContain("REPORT DETAILS");
    expect(log).toContain("Report version".toUpperCase());
    expect(log).toContain(`v${brief.meta.reportVersion}`);
    expect(log).toContain(brief.engine.label);
    expect(log).toContain(brief.domain.label);
    expect(log).toContain(`${brief.completeness.score}%`);
  });

  it("contains all required report sections", () => {
    for (const heading of [
      "Report contents",
      "Executive summary",
      "Original project request",
      "Problem statement",
      "Target users",
      "Functional requirements",
      "Non-functional requirements",
      "Technical architecture and proposed technology",
      "Integrations and dependencies",
      "Constraints",
      "Expected outcomes",
      "Success metrics",
      "Assumptions",
      "Open questions",
      "Requirement completeness and validation summary",
    ]) {
      expect(log).toContain(heading);
    }
  });

  it("contains exactly the validated brief data", () => {
    expect(briefSchema.parse(brief)).toEqual(brief);

    expect(log).toContain(pdfSafeText(brief.originalRequest.slice(0, 60)));
    expect(log).toContain(pdfSafeText(brief.problem.statement.slice(0, 50)));
    expect(log).toContain(pdfSafeText(brief.expectedOutcomes.summary.slice(0, 50)));

    for (const user of brief.targetUsers) {
      expect(log).toContain(pdfSafeText(user.name));
      expect(log).toContain(pdfSafeText(user.description.slice(0, 40)));
    }
    for (const requirement of brief.functionalRequirements) {
      expect(log).toContain(requirement.id);
      expect(log).toContain(pdfSafeText(requirement.title));
      expect(log).toContain(pdfSafeText(requirement.trace.slice(0, 24)));
    }
    for (const requirement of brief.nonFunctionalRequirements) {
      expect(log).toContain(requirement.id);
      expect(log).toContain(pdfSafeText(requirement.title));
    }
    for (const constraint of brief.constraints) {
      expect(log).toContain(pdfSafeText(constraint.label));
      expect(log).toContain(pdfSafeText(constraint.value.slice(0, 40)));
    }
    for (const metric of brief.successMetrics) {
      expect(log).toContain(metric.id);
      expect(log).toContain(pdfSafeText(metric.metric));
    }
    for (const assumption of brief.assumptions.slice(0, 5)) {
      expect(log).toContain(pdfSafeText(assumption.statement.slice(0, 40)));
    }
    for (const question of brief.openQuestions) {
      expect(log).toContain(pdfSafeText(question.slice(0, 40)));
    }
    for (const row of brief.completeness.rows) {
      expect(log).toContain(pdfSafeText(row.label));
    }
    expect(log).toContain(pdfSafeText(brief.completeness.summary.slice(0, 40)));
  });

  it("keeps the home automation regression clean in the PDF", () => {
    const lower = log.toLowerCase();
    expect(lower).not.toMatch(/\bpayments?\b/);
    expect(lower).not.toMatch(/\bbookings?\b/);
    expect(lower).not.toMatch(/\bpartners?\b/);
    expect(lower).not.toMatch(/\bsuppliers?\b/);
    expect(lower).not.toMatch(/\bsales\b/);
  });

  it("handles very long text and produces additional pages without clipping", () => {
    const longBrief = cloneBrief(brief);
    longBrief.overview = `This is a long overview. ${"It explains the project scope in detail. ".repeat(45)}${"A".repeat(320)}`;
    longBrief.functionalRequirements[0].detail = `Long detail. ${"The system must handle this requirement reliably. ".repeat(70)}${"B".repeat(260)}`;
    longBrief.functionalRequirements[0].trace = `Original request: ${"trace evidence ".repeat(60)}`;
    longBrief.assumptions = Array.from({ length: 12 }, (_, index) => ({
      dimension: "nonFunctional" as const,
      kind: "assumption" as const,
      statement: `Assumption ${index + 1}: ${"This baseline must be confirmed before build starts. ".repeat(10)}`,
    }));
    longBrief.openQuestions = Array.from(
      { length: 12 },
      (_, index) => `Open question ${index + 1}: ${"What detail should be confirmed before commitment? ".repeat(4)}`,
    );

    const longResult = buildPdfReport(longBrief);
    const longLog = longResult.textLog.join("\n");
    expect(longResult.pageCount).toBeGreaterThan(result.pageCount);
    expect(longResult.pageCount).toBeGreaterThan(5);
    expect(pdfHeader(longResult)).toBe("%PDF-");
    expect(longResult.violations).toEqual([]);
    expect(longLog).toContain("This is a long overview.");
    expect(longLog).toContain("Long detail.");
    expect(longLog).toContain("A".repeat(30));
    expect(longLog).toContain("B".repeat(30));
    expect(longLog).toContain("Requirement completeness and validation summary");
    expect(longLog).toContain(`Page ${longResult.pageCount} of ${longResult.pageCount}`);
  });

  it("handles empty and optional fields gracefully", () => {
    const minimal = cloneBrief(brief);
    minimal.targetUsers = [];
    minimal.integrations = [];
    minimal.assumptions = [];
    minimal.openQuestions = [];
    minimal.successMetrics = [];
    minimal.technology.items = minimal.technology.items.slice(0, 1);
    minimal.constraints = minimal.constraints.slice(0, 1);

    const minimalResult = buildPdfReport(minimal);
    const minimalLog = minimalResult.textLog.join("\n");
    expect(pdfHeader(minimalResult)).toBe("%PDF-");
    expect(minimalResult.pageCount).toBeGreaterThanOrEqual(3);
    expect(minimalResult.violations).toEqual([]);
    expect(minimalLog).toContain("No target users were identified.");
    expect(minimalLog).toContain("No integrations or external dependencies were identified.");
    expect(minimalLog).toContain("No success metrics were defined.");
    expect(minimalLog).toContain("No assumptions recorded.");
    expect(minimalLog).toContain("No open questions recorded.");
    expect(minimalLog).toContain("Requirement completeness and validation summary");
  });
});

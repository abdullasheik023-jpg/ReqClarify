import { describe, expect, it } from "vitest";
import { briefSchema } from "@/lib/engine/schemas";
import {
  HOME_AUTOMATION_INPUT,
  briefText,
  frTitles,
  makeBrief,
  metricNames,
  promptsText,
} from "./helpers";

describe("home automation critical regression", () => {
  const { analysis, questions, brief } = makeBrief(HOME_AUTOMATION_INPUT);

  it("detects the home automation domain and preserves the context", () => {
    expect(analysis.domain.id).toBe("home-automation");
    expect(analysis.findings).toHaveLength(10);
    expect(analysis.context.appliances).toEqual(expect.arrayContaining(["lights", "fans", "water motors"]));
    expect(analysis.platform.id).toBe("mobile-app");
  });

  it("generates a project-specific title", () => {
    expect(brief.title).toBe("Smart AI Home Automation System");
  });

  it("identifies relevant target users", () => {
    expect(brief.targetUsers.map((user) => user.name)).toContain("Homeowners and family members");
    expect(brief.targetUsers.some((user) => /partner|supplier/i.test(user.name))).toBe(false);
  });

  it("extracts appliance control, tank monitoring, mobile control and alerts", () => {
    const titles = frTitles(brief);
    expect(titles).toContain("Appliance control");
    expect(titles).toContain("Water tank monitoring");
    expect(titles).toContain("Mobile app control");
    expect(titles).toContain("Alerts & notifications");

    const appliance = brief.functionalRequirements.find((item) => item.title === "Appliance control");
    expect(appliance?.detail).toMatch(/lights, fans, and water motors/);
    expect(appliance?.source).toBe("input");
  });

  it("lists relevant constraints: hardware, connectivity, safety, budget and timeline", () => {
    const labels = brief.constraints.map((constraint) => constraint.label);
    expect(labels).toEqual(expect.arrayContaining(["Hardware", "Connectivity", "Safety", "Budget", "Timeline"]));
    expect(brief.constraints.find((item) => item.label === "Hardware")?.value).toMatch(/controller|relays|sensors/i);
  });

  it("defines relevant success metrics", () => {
    const metrics = metricNames(brief);
    expect(metrics).toContain("Reliable appliance control");
    expect(metrics).toContain("Accurate water-level monitoring");
    expect(metrics).toContain("Timely notifications");
  });

  it("never inserts unrelated features, users or sales-oriented metrics", () => {
    const text = briefText(brief);
    expect(text).not.toMatch(/\bonline payments?\b/);
    expect(text).not.toMatch(/\bpayments?\b/);
    expect(text).not.toMatch(/\bbookings?\b/);
    expect(text).not.toMatch(/\bscheduling\b/);
    expect(text).not.toMatch(/\bpartners?\b/);
    expect(text).not.toMatch(/\bsuppliers?\b/);
    expect(text).not.toMatch(/\bsales\b/);
    expect(text).not.toMatch(/\brevenue\b/);

    for (const metric of metricNames(brief)) {
      expect(metric.toLowerCase()).not.toMatch(/sale|booking|revenue/);
    }
    for (const title of frTitles(brief)) {
      expect(title.toLowerCase()).not.toMatch(/payment|booking|partner|supplier/);
    }
  });

  it("asks relevant clarification questions for the home automation gaps", () => {
    const prompts = promptsText(questions);
    expect(prompts).toMatch(/automation rules/);
    expect(prompts).toMatch(/water tank monitoring/);
    expect(prompts).toMatch(/alerts/);
    expect(prompts).toMatch(/hardware and connectivity/);
    expect(prompts).toMatch(/safety and reliability/);
    expect(prompts).toMatch(/who should be able to control/);
    expect(prompts).toMatch(/constraints/);
    expect(prompts).not.toMatch(/payment|booking|supplier|partner/);
  });

  it("keeps every requirement traceable and the brief schema-valid", () => {
    expect(() => briefSchema.parse(brief)).not.toThrow();
    for (const requirement of brief.functionalRequirements) {
      expect(requirement.trace.length).toBeGreaterThan(10);
      expect(requirement.trace).toMatch(/^(Original request|Clarification answer)/);
    }
    for (const requirement of brief.nonFunctionalRequirements) {
      expect(requirement.trace.length).toBeGreaterThan(10);
    }
    expect(brief.assumptions.every((item) => item.kind === "assumption" || item.kind === "inferred")).toBe(true);
    expect(brief.problem.source).toBe("inferred");
    expect(brief.completeness.rows).toHaveLength(10);
  });
});

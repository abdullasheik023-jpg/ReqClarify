import { describe, expect, it } from "vitest";
import {
  ECOMMERCE_INPUT,
  EDUCATION_INPUT,
  HEALTHCARE_INPUT,
  HOME_AUTOMATION_INPUT,
  SOFTWARE_INPUT,
  briefText,
  frTitles,
  makeBrief,
  metricNames,
  optionsText,
  promptsText,
} from "./helpers";

describe("domain 1 — home automation", () => {
  const { analysis, questions, brief } = makeBrief(HOME_AUTOMATION_INPUT);

  it("detects the domain, title and users", () => {
    expect(analysis.domain.id).toBe("home-automation");
    expect(brief.title).toBe("Smart AI Home Automation System");
    expect(brief.targetUsers.map((user) => user.name)).toContain("Homeowners and family members");
  });

  it("produces relevant requirements and metrics only", () => {
    expect(frTitles(brief)).toEqual(
      expect.arrayContaining(["Appliance control", "Water tank monitoring", "Mobile app control", "Alerts & notifications"]),
    );
    expect(metricNames(brief)).toEqual(
      expect.arrayContaining(["Reliable appliance control", "Accurate water-level monitoring", "Timely notifications"]),
    );
    expect(briefText(brief)).not.toMatch(/\bpayment|booking|supplier|partner|sales\b/);
  });

  it("asks domain-relevant questions", () => {
    expect(promptsText(questions)).toMatch(/automation rules|water tank|hardware/);
    expect(optionsText(questions)).toMatch(/esp32|water-level sensor|manual override/);
  });
});

describe("domain 2 — healthcare", () => {
  const { analysis, questions, brief } = makeBrief(HEALTHCARE_INPUT);

  it("detects the healthcare domain", () => {
    expect(analysis.domain.id).toBe("healthcare");
    expect(brief.domain.label).toBe("Healthcare");
    expect(brief.title).toMatch(/clinic|healthcare/i);
  });

  it("produces patient-records, scheduling and reminder requirements", () => {
    const titles = frTitles(brief);
    expect(titles).toEqual(
      expect.arrayContaining(["Patient records", "Appointment scheduling", "Reminders & notifications"]),
    );
    expect(brief.targetUsers.map((user) => user.name).join(", ")).toMatch(/patient|doctor/i);
    expect(briefText(brief)).not.toMatch(/online payments?|home automation|water tank|shopping cart|students?/);
  });

  it("asks healthcare-specific questions", () => {
    const prompts = promptsText(questions);
    expect(prompts).toMatch(/who will use the system/);
    expect(prompts).toMatch(/privacy and compliance/);
    expect(prompts).toMatch(/clinical tools|devices/);
    expect(prompts).not.toMatch(/how should customers pay|automation rules/);
    expect(optionsText(questions)).toMatch(/hipaa|patients|lab/);
  });
});

describe("domain 3 — e-commerce", () => {
  const { analysis, questions, brief } = makeBrief(ECOMMERCE_INPUT);

  it("detects the e-commerce domain", () => {
    expect(analysis.domain.id).toBe("ecommerce");
    expect(brief.title).toMatch(/e-commerce/i);
  });

  it("produces catalog, cart, payment, fulfilment and inventory requirements", () => {
    const titles = frTitles(brief);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Product catalog",
        "Cart & checkout",
        "Online payments",
        "Order management & fulfilment",
        "Inventory tracking",
      ]),
    );
    expect(brief.targetUsers.map((user) => user.name).join(", ")).toMatch(/online shoppers|customers/i);
    expect(brief.targetUsers.map((user) => user.name)).toContain("Staff");
    expect(metricNames(brief).join(" ")).toMatch(/order|cart|payment|stock/i);
    expect(briefText(brief)).not.toMatch(/home automation|water tank|patients?|students?|booking/);
  });

  it("asks commerce-relevant questions", () => {
    const prompts = promptsText(questions);
    expect(prompts).toMatch(/who will use the store/);
    expect(prompts).toMatch(/connect to existing tools|constraints/);
    expect(prompts).not.toMatch(/automation rules|water tank|hipaa/);
    expect(optionsText(questions)).toMatch(/payment provider|inventory|shipping/);
  });
});

describe("domain 4 — education", () => {
  const { analysis, questions, brief } = makeBrief(EDUCATION_INPUT);

  it("detects the education domain", () => {
    expect(analysis.domain.id).toBe("education");
    expect(brief.title).toMatch(/school|learning/i);
  });

  it("produces course, assignment, assessment and attendance requirements", () => {
    const titles = frTitles(brief);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Course & lesson content",
        "Assignments & submissions",
        "Quizzes, exams & grading",
        "Attendance tracking",
      ]),
    );
    expect(brief.targetUsers.map((user) => user.name).join(", ")).toMatch(/students?|teachers?/i);
    expect(metricNames(brief).join(" ")).toMatch(/completion|submission|learner|grading/i);
    expect(briefText(brief)).not.toMatch(/online payments?|booking|water tank|patients?|shopping cart/);
  });

  it("asks education-relevant questions", () => {
    const prompts = promptsText(questions);
    expect(prompts).toMatch(/who will use the learning platform/);
    expect(prompts).toMatch(/access the platform|privacy|safeguarding|connect to existing tools/);
    expect(prompts).not.toMatch(/how should customers pay|automation rules|hipaa/);
    expect(optionsText(questions)).toMatch(/students|teachers|guardian consent/);
  });
});

describe("domain 5 — software development", () => {
  const { analysis, questions, brief } = makeBrief(SOFTWARE_INPUT);

  it("detects the software development domain", () => {
    expect(analysis.domain.id).toBe("software");
    expect(brief.title).toMatch(/software|release|code review/i);
  });

  it("produces issue, review, CI/CD and sprint requirements", () => {
    const titles = frTitles(brief);
    expect(titles).toEqual(
      expect.arrayContaining([
        "Issue & task tracking",
        "Code review workflow",
        "CI/CD pipeline visibility",
        "Sprint & board planning",
      ]),
    );
    expect(brief.targetUsers.map((user) => user.name)).toContain("Software development teams");
    expect(metricNames(brief).join(" ")).toMatch(/lead time|deployment|review/i);
    expect(briefText(brief)).not.toMatch(/home automation|water tank|patients?|students?|online payments?|booking/);
  });

  it("asks engineering-relevant questions", () => {
    const prompts = promptsText(questions);
    expect(prompts).toMatch(/who will use the tool/);
    expect(prompts).toMatch(/developer tools|constraints/);
    expect(prompts).not.toMatch(/water tank|automation rules|hipaa|students/);
    expect(optionsText(questions)).toMatch(/github|gitlab|ci server|slack/);
  });
});

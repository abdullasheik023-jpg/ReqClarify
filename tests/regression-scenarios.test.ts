import { describe, expect, it } from "vitest";
import { analyzeInput } from "@/lib/engine/analyzer";
import { buildQuestions } from "@/lib/engine/questions";
import { LIMITS } from "@/lib/engine/limits";
import type { Answers } from "@/lib/engine/schemas";
import { briefText, frTitles, makeBrief, optionsText, promptsText } from "./helpers";

interface Scenario {
  id: string;
  input: string;
  domain: string;
  prompts: RegExp[];
  options: RegExp[];
  forbiddenOptions: RegExp[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "1 smart home automation",
    input:
      "I want a smart home automation system that controls lights, fans and water motors from a mobile app, monitors the water tank and sends alerts when the tank is full or empty.",
    domain: "home-automation",
    prompts: [/automation rules/i, /water tank/i, /alerts/i, /hardware and connectivity/i],
    options: [/water-level sensor/i, /esp32|wi-fi|not decided/i, /manual override|fail-safe/i, /push notification|sms/i],
    forbiddenOptions: [/online payment|shopping cart|product review|patient|student|invoice/i],
  },
  {
    id: "2 healthcare management",
    input:
      "Build a healthcare management system for a small hospital where doctors manage patient records, appointments and prescriptions.",
    domain: "healthcare",
    prompts: [/who will use the system/i, /devices do staff and patients need/i, /privacy and compliance/i],
    options: [/patients?/i, /doctors?/i, /hipaa|gdpr|role-based/i, /ehr|lab|pharmacy/i],
    forbiddenOptions: [/shopping cart|add to cart|water motor|smart home|student|job post/i],
  },
  {
    id: "3 e-commerce platform",
    input:
      "Build an e-commerce platform where customers browse products, add items to a cart, pay online and track their orders.",
    domain: "ecommerce",
    prompts: [/who will use the store/i, /how should customers pay/i, /deliver/i, /staff|manage/i],
    options: [/card|upi|bank transfer/i, /home delivery|store pickup|courier/i, /products? and prices|stock levels|orders and status/i],
    forbiddenOptions: [/patient|hipaa|clinic|water tank|student|glucose/i],
  },
  {
    id: "4 education management",
    input:
      "Create an education management system for a college with courses, assignments, quizzes, attendance and student progress tracking.",
    domain: "education",
    prompts: [/who will use the learning platform/i, /privacy|safeguarding/i, /access the platform/i],
    options: [/students?/i, /teachers?/i, /quizzes?|assignments?|attendance/i, /web browser|mobile app/i],
    forbiddenOptions: [/online payments?|card payment|water tank|patient|hipaa|shopping cart/i],
  },
  {
    id: "5 food delivery application",
    input:
      "I want a food delivery application where customers order food from restaurants, pay online, and track the delivery of their order.",
    domain: "food-delivery",
    prompts: [/who will use the food delivery platform/i, /what should customers be able to order/i, /payment methods/i, /how should food reach the customer/i],
    options: [/restaurants? and menus?|browse restaurants/i, /delivery riders?|third-party couriers/i, /card payment|cash on delivery/i, /live rider map|status timeline/i],
    forbiddenOptions: [/patient|hipaa|student|classroom|water motor|job posting/i],
  },
  {
    id: "6 hospital appointment system",
    input:
      "Build a hospital appointment booking system where patients book doctor appointments online and receive SMS reminders.",
    domain: "healthcare",
    prompts: [/who will use the system/i, /patient information|records/i],
    options: [/patients?/i, /doctors?/i, /reminders?|confirmations?|sms/i],
    forbiddenOptions: [/shopping cart|product catalog|water motor|student|job post/i],
  },
  {
    id: "7 iot agriculture monitoring",
    input:
      "Build an IoT-based agriculture monitoring system that uses soil moisture sensors to monitor crops and control irrigation automatically.",
    domain: "agriculture",
    prompts: [/which conditions should the sensors monitor/i, /irrigation/i, /hardware and connectivity/i, /alerts/i],
    options: [/soil moisture/i, /ultrasonic|float switch|water (tank|source)/i, /esp32|arduino|lora|gsm|solar/i, /weather|mqtt|sms/i],
    forbiddenOptions: [/shopping cart|patient|student|job post|classroom|restaurant menu/i],
  },
  {
    id: "8 personal finance management",
    input:
      "Create a personal finance management app where users track expenses, set budgets and get reports on their spending.",
    domain: "finance",
    prompts: [/who is this finance app for/i, /what should users be able to track/i, /reports and insights/i, /privacy|protection/i],
    options: [/expenses?/i, /budgets?/i, /savings goals?|income/i, /category breakdown|monthly spending summary/i],
    forbiddenOptions: [/patient|hipaa|water tank|student assignment|job post|delivery rider/i],
  },
  {
    id: "9 job recruitment platform",
    input:
      "Build a job recruitment platform where employers post jobs, candidates apply with their resumes and recruiters track applications.",
    domain: "recruitment",
    prompts: [/who will use the recruitment platform/i, /hiring steps/i, /candidates find jobs/i],
    options: [/job postings/i, /applications? and resumes?/i, /interview scheduling|screening/i, /candidates?|recruiters?|employers?/i],
    forbiddenOptions: [/patient|hipaa|water motor|shopping cart|soil moisture|classroom/i],
  },
  {
    id: "10 social networking application",
    input:
      "Build a social networking application where users create profiles, post updates, follow friends and send messages.",
    domain: "social",
    prompts: [/who will use the social platform/i, /social features/i, /privacy and safety/i, /feed and messages/i],
    options: [/profiles?/i, /posts? and feed/i, /follow|friend/i, /direct messaging|messages/i],
    forbiddenOptions: [/patient|hipaa|water motor|shopping cart|soil moisture|job post/i],
  },
];

function planFor(input: string, answers: Answers = {}) {
  const analysis = analyzeInput(input);
  return { analysis, questions: buildQuestions(analysis, answers) };
}

describe("10-scenario regression suite", () => {
  for (const scenario of SCENARIOS) {
    describe(scenario.id, () => {
      const { analysis, questions, brief } = makeBrief(scenario.input);

      it("classifies the request into the right domain", () => {
        expect(analysis.domain.id).toBe(scenario.domain);
        expect(analysis.domain.confidence).toBeGreaterThanOrEqual(0.55);
      });

      it("asks questions that fit the request", () => {
        expect(questions.length).toBeGreaterThan(0);
        expect(questions.length).toBeLessThanOrEqual(LIMITS.maxQuestions + LIMITS.maxFollowUps);
        const prompts = promptsText(questions);
        for (const pattern of scenario.prompts) {
          expect(prompts).toMatch(pattern);
        }
      });

      it("offers options that match the questions", () => {
        const options = optionsText(questions);
        for (const pattern of scenario.options) {
          expect(options).toMatch(pattern);
        }
      });

      it("never shows options from another domain", () => {
        const options = optionsText(questions);
        for (const pattern of scenario.forbiddenOptions) {
          expect(options).not.toMatch(pattern);
        }
      });

      it("keeps the original request and maps answers into the brief", () => {
        expect(brief.originalRequest).toBe(analysis.input);
        const answers: Answers = {};
        for (const question of questions) {
          if (question.kind !== "text" && question.options?.length) {
            answers[question.id] = { kind: "choice", values: [question.options[0].value] };
          }
        }
        const answered = makeBrief(scenario.input, answers).brief;
        expect(answered.originalRequest).toBe(analysis.input);
        const fromAnswers = [
          ...answered.functionalRequirements,
          ...answered.nonFunctionalRequirements,
          ...answered.constraints,
        ].filter((item) => item.source === "answer");
        const choiceQuestions = questions.filter((question) => question.kind !== "text" && question.options?.length);
        expect(fromAnswers.length).toBeGreaterThan(0);
        expect(choiceQuestions.length).toBeGreaterThan(0);
        expect(answered.meta.questionsAnswered).toBeGreaterThan(0);
        expect(briefText(answered)).not.toMatch(/undefined|\[object object\]/);
        expect(frTitles(answered).length).toBeGreaterThan(0);
      });
    });
  }

  it("renders a PDF report without overflow for every scenario", async () => {
    const { buildPdfReport } = await import("@/lib/export/pdf");
    for (const scenario of SCENARIOS) {
      const { brief } = makeBrief(scenario.input);
      const pdf = buildPdfReport(brief);
      expect(pdf.violations).toEqual([]);
    }
  });

  it("does not repeat the same question or ask twice for the same field", () => {
    for (const scenario of SCENARIOS) {
      const { questions } = planFor(scenario.input);
      const ids = questions.map((question) => question.id);
      expect(new Set(ids).size).toBe(ids.length);
      const prompts = questions.map((question) => question.prompt.toLowerCase());
      expect(new Set(prompts).size).toBe(prompts.length);
      const fields = questions.filter((q) => q.field && q.kind !== "text").map((q) => q.field);
      expect(new Set(fields).size).toBe(fields.length);
    }
  });
});

describe("answer-driven follow-up questions", () => {
  it("asks about tank sensing after tank monitoring is chosen (home automation)", () => {
    const input = SCENARIOS[0].input;
    const before = planFor(input).questions.map((question) => question.id);
    expect(before).not.toContain("q-ha-tank-sensing");

    const answers: Answers = { "q-ha-tank": { kind: "choice", values: ["auto-cutoff"] } };
    const after = planFor(input, answers);
    expect(after.questions.map((question) => question.id)).toContain("q-ha-tank-sensing");
    const followUp = after.questions.find((question) => question.id === "q-ha-tank-sensing");
    expect(followUp?.options?.map((option) => option.label).join(" ")).toMatch(/ultrasonic/i);
    expect(followUp?.options?.map((option) => option.label).join(" ")).toMatch(/tank-full alert|low-water alert/i);

    const { brief } = makeBrief(input, {
      ...answers,
      "q-ha-tank-sensing": { kind: "choice", values: ["ultrasonic", "auto-motor-control"] },
    });
    expect(frTitles(brief)).toEqual(
      expect.arrayContaining(["Ultrasonic tank level sensing", "Automatic motor control from tank level"]),
    );
  });

  it("asks about the payment flow after card payment is chosen (e-commerce)", () => {
    const input = SCENARIOS[2].input;
    const answers: Answers = { "q-ec-payments": { kind: "choice", values: ["card"] } };
    const after = planFor(input, answers);
    const followUp = after.questions.find((question) => question.id === "q-ec-payments-detail");
    expect(followUp).toBeDefined();
    expect(followUp?.prompt).toMatch(/payment flow/i);
    expect(followUp?.options?.map((option) => option.label).join(" ")).toMatch(/gateway/i);
    expect(followUp?.options?.map((option) => option.label).join(" ")).toMatch(/refund/i);

    const { brief } = makeBrief(input, {
      ...answers,
      "q-ec-payments-detail": { kind: "choice", values: ["refunds"] },
    });
    expect(frTitles(brief)).toContain("Refund handling");
  });

  it("asks how the water level is monitored after water monitoring is chosen (agriculture)", () => {
    const input = SCENARIOS[6].input;
    const answers: Answers = { "q-ag-sensors": { kind: "choice", values: ["water-level"] } };
    const after = planFor(input, answers);
    expect(after.questions.map((question) => question.id)).toContain("q-ag-water-followup");
  });

  it("asks messaging follow-up only when messaging is chosen (social)", () => {
    const input = SCENARIOS[9].input;
    const withoutMessaging = planFor(input, { "q-sn-features": { kind: "choice", values: ["profiles"] } });
    expect(withoutMessaging.questions.map((question) => question.id)).not.toContain("q-sn-messaging-followup");

    const withMessaging = planFor(input, { "q-sn-features": { kind: "choice", values: ["messaging"] } });
    expect(withMessaging.questions.map((question) => question.id)).toContain("q-sn-messaging-followup");
  });

  it("ignores tampered answers when deciding follow-ups", () => {
    const input = SCENARIOS[0].input;
    const tampered: Answers = { "q-ha-tank": { kind: "choice", values: ["not-a-real-option"] } };
    const after = planFor(input, tampered);
    expect(after.questions.map((question) => question.id)).not.toContain("q-ha-tank-sensing");
  });
});

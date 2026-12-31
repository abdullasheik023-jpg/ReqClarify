import { analyzeInput } from "@/lib/engine/analyzer";
import { buildBrief } from "@/lib/engine/brief-builder";
import { buildQuestions } from "@/lib/engine/questions";
import { RULE_ENGINE_INFO } from "@/lib/engine/rules-engine";
import type { Answers, ClarificationPlan, ProjectBrief, Question } from "@/lib/engine/schemas";

export const HOME_AUTOMATION_INPUT =
  "I want to build an AI-powered home automation system that controls lights, fans and water motors using a mobile application. It should also monitor the water tank and send alerts.";

export const HEALTHCARE_INPUT =
  "Build a patient management system for our clinic. Doctors and reception staff need patient records and appointment scheduling, and patients should get SMS reminders.";

export const ECOMMERCE_INPUT =
  "Build an online store for our furniture shop. Customers should browse products, add to cart, pay by card, and track delivery. Staff need to manage orders and stock.";

export const EDUCATION_INPUT =
  "Create an online learning platform for our school. Students access lessons, submit assignments, take quizzes, and teachers track attendance and grades.";

export const SOFTWARE_INPUT =
  "Build an issue tracking and release dashboard for our software development team. Connect to GitHub and our CI server to show pull requests, builds, and sprint progress.";

export function makePlan(input: string): ClarificationPlan {
  const analysis = analyzeInput(input);
  return { analysis, questions: buildQuestions(analysis) };
}

export function makeBrief(input: string, answers: Answers = {}) {
  const analysis = analyzeInput(input);
  const questions = buildQuestions(analysis, answers);
  const plan = { analysis, questions };
  const brief = buildBrief({
    analysis: plan.analysis,
    questions: plan.questions,
    answers,
    engine: RULE_ENGINE_INFO,
  });
  return { analysis: plan.analysis, questions: plan.questions, brief };
}

export function promptsText(questions: Question[]): string {
  return questions.map((question) => question.prompt).join(" | ").toLowerCase();
}

export function optionsText(questions: Question[]): string {
  return questions
    .flatMap((question) => (question.options ?? []).map((option) => option.label))
    .join(" | ")
    .toLowerCase();
}

export function briefText(brief: ProjectBrief): string {
  return JSON.stringify(brief).toLowerCase();
}

export function frTitles(brief: ProjectBrief): string[] {
  return brief.functionalRequirements.map((item) => item.title);
}

export function metricNames(brief: ProjectBrief): string[] {
  return brief.successMetrics.map((item) => item.metric);
}

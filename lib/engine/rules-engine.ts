import { analyzeInput } from "./analyzer";
import { buildBrief } from "./brief-builder";
import type { BriefGenerationRequest, ClarificationEngine } from "./contract";
import { buildQuestions } from "./questions";
import type { Answers, ClarificationPlan, ProjectBrief } from "./schemas";

export const RULE_ENGINE_INFO = {
  id: "rules",
  label: "Rule-based engine v2",
  version: "2.0.0",
} as const;

export const ruleBasedEngine: ClarificationEngine = {
  id: RULE_ENGINE_INFO.id,
  label: RULE_ENGINE_INFO.label,

  async analyze(input: string, answers: Answers = {}): Promise<ClarificationPlan> {
    const analysis = analyzeInput(input);
    return { analysis, questions: buildQuestions(analysis, answers) };
  },

  async generateBrief({ input, answers }: BriefGenerationRequest): Promise<ProjectBrief> {
    const analysis = analyzeInput(input);
    const questions = buildQuestions(analysis, answers);
    return buildBrief({ analysis, questions, answers, engine: RULE_ENGINE_INFO });
  },
};

import { analyzeInput } from "./analyzer";
import { buildBrief } from "./brief-builder";
import type { BriefGenerationRequest, ClarificationEngine } from "./contract";
import { domainHintFromAnswers } from "./domains";
import { buildQuestions } from "./questions";
import type { Answers, ClarificationPlan, ProjectBrief } from "./schemas";

export const RULE_ENGINE_INFO = {
  id: "rules",
  label: "Rule-based engine v2",
  version: "2.0.0",
} as const;

/**
 * A domain chosen in the discovery question re-runs the analysis against that
 * domain, so features, questions and the final brief all match the user's pick.
 */
function analyzeWithAnswers(input: string, answers: Answers) {
  const domainHint = domainHintFromAnswers(input, answers) ?? undefined;
  return analyzeInput(input, { domainHint });
}

export const ruleBasedEngine: ClarificationEngine = {
  id: RULE_ENGINE_INFO.id,
  label: RULE_ENGINE_INFO.label,

  async analyze(input: string, answers: Answers = {}): Promise<ClarificationPlan> {
    const analysis = analyzeWithAnswers(input, answers);
    return { analysis, questions: buildQuestions(analysis, answers) };
  },

  async generateBrief({ input, answers }: BriefGenerationRequest): Promise<ProjectBrief> {
    const analysis = analyzeWithAnswers(input, answers);
    const questions = buildQuestions(analysis, answers);
    return buildBrief({ analysis, questions, answers, engine: RULE_ENGINE_INFO });
  },
};

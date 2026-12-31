import type { Answers, ClarificationPlan, ProjectBrief } from "./schemas";

export interface BriefGenerationRequest {
  input: string;
  answers: Answers;
}

/**
 * The single integration point for a brief-generation engine.
 *
 * The app (API routes, UI, export, storage) only depends on this interface.
 * Swapping the rule-based engine for an AI model means implementing these two
 * methods and registering the implementation in `engine.ts`.
 */
export interface ClarificationEngine {
  id: string;
  label: string;
  /**
   * Analyses the request and returns the clarification plan. When answers are
   * supplied the question list is refreshed so follow-up questions that depend
   * on those answers appear.
   */
  analyze(input: string, answers?: Answers): Promise<ClarificationPlan>;
  generateBrief(request: BriefGenerationRequest): Promise<ProjectBrief>;
}

export class EngineUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineUnavailableError";
  }
}

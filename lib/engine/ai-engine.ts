import { EngineUnavailableError, type BriefGenerationRequest, type ClarificationEngine } from "./contract";
import type { Answers, ClarificationPlan, ProjectBrief } from "./schemas";

/**
 * Reserved integration point for a future AI model.
 *
 * Nothing in the product calls an AI provider today. This stub exists so a model
 * can be added without touching the UI, the API routes, or the export layer:
 *
 *   1. Implement `analyze` and `generateBrief` against a model of choice, using
 *      `clarificationPlanSchema` and `briefSchema` (lib/engine/schemas.ts) as the
 *      structured-output contract so responses validate exactly like the rules.
 *   2. Keep the honesty contract: anything not stated by the user must stay
 *      tagged as "assumed" and appear under assumptions / open questions.
 *   3. Register the implementation in `engine.ts` and set REQCLARIFY_ENGINE=ai.
 */
export const aiEngineStub: ClarificationEngine = {
  id: "ai",
  label: "AI engine (not configured)",

  async analyze(_input: string, _answers?: Answers): Promise<ClarificationPlan> {
    throw new EngineUnavailableError(
      "The AI engine is selected but has not been implemented. Set REQCLARIFY_ENGINE=rules or implement lib/engine/ai-engine.ts.",
    );
  },

  async generateBrief(_request: BriefGenerationRequest): Promise<ProjectBrief> {
    throw new EngineUnavailableError(
      "The AI engine is selected but has not been implemented. Set REQCLARIFY_ENGINE=rules or implement lib/engine/ai-engine.ts.",
    );
  },
};

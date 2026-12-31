import { domainForAnalysis } from "./analyzer";
import { OUTCOME_OPTIONS } from "./domains/general";
import type { DomainQuestion, QuestionContext } from "./domains/types";
import { LIMITS } from "./limits";
import type { Analysis, DimensionFinding, DimensionId, Question, QuestionOption } from "./schemas";

const FALLBACK_OUTCOMES: DomainQuestion = {
  id: "q-outcomes",
  field: "outcomes",
  dimension: "outcomes",
  order: 70,
  priority: 66,
  kind: "single",
  prompt: "How will you know the first release worked?",
  help: "Choose the outcome that matters most. Use 'Something else' to give a concrete target.",
  options: OUTCOME_OPTIONS as QuestionOption[],
  allowOther: true,
  otherLabel: "A different outcome or target",
  when: (ctx) => ctx.finding("outcomes").status !== "found",
};

function toQuestion(definition: DomainQuestion, ctx: QuestionContext): Question {
  const base: Question = {
    id: definition.id,
    dimension: definition.dimension,
    kind: definition.kind,
    prompt: definition.prompt,
    help: definition.help,
    options: definition.options,
    placeholder: definition.placeholder,
    allowOther: definition.allowOther,
    otherLabel: definition.otherLabel,
    maxLength: definition.maxLength,
    field: definition.field,
  };
  const override = definition.build?.(ctx);
  return override ? { ...base, ...override } : base;
}

/**
 * Picks the most relevant gaps for the detected project domain, then orders them
 * as a natural conversation. Deterministic: the same input always yields the same questions.
 */
export function buildQuestions(analysis: Analysis): Question[] {
  const domain = domainForAnalysis(analysis);
  const findings = new Map<DimensionId, DimensionFinding>();
  for (const item of analysis.findings) findings.set(item.id, item);

  const ctx: QuestionContext = {
    input: analysis.input,
    analysis,
    featureIds: new Set(analysis.features.map((feature) => feature.id)),
    constraintKinds: new Set(analysis.constraints.map((item) => item.kind)),
    entities: analysis.context,
    finding: (id) =>
      findings.get(id) ?? {
        id,
        status: "missing",
        confidence: 0,
        summary: "",
        evidence: [],
      },
  };

  const candidates = [...domain.questions, FALLBACK_OUTCOMES].filter((definition) =>
    definition.when ? definition.when(ctx) : true,
  );

  const seen = new Set<string>();
  const unique = candidates.filter((definition) => {
    if (seen.has(definition.id)) return false;
    seen.add(definition.id);
    return true;
  });

  const ranked = [...unique].sort((a, b) => b.priority - a.priority).slice(0, LIMITS.maxQuestions);
  ranked.sort((a, b) => a.order - b.order || b.priority - a.priority || a.id.localeCompare(b.id));

  return ranked.map((definition) => toQuestion(definition, ctx));
}

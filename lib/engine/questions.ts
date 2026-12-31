import { domainForAnalysis } from "./analyzer";
import { DOMAIN_QUESTION_ID } from "./domains";
import { OUTCOME_OPTIONS } from "./domains/general";
import type { DomainQuestion, QuestionContext } from "./domains/types";
import { LIMITS } from "./limits";
import type { Analysis, Answers, DimensionFinding, DimensionId, Question, QuestionOption } from "./schemas";

/**
 * Asked first when the request could belong to more than one domain. The chosen
 * option is read back by domainHintFromAnswers() and re-runs the analysis with
 * that domain, so the next questions fit the right kind of project.
 */
const DOMAIN_DISCOVERY_QUESTION: DomainQuestion = {
  id: DOMAIN_QUESTION_ID,
  field: "domain",
  dimension: "overview",
  order: 0,
  priority: 100,
  kind: "single",
  prompt: "Which of these is closest to what you want to build?",
  help: "Your description fits more than one area, so this keeps the next questions relevant. You can edit your request afterwards if none fit.",
  discovery: true,
  when: (ctx) => Boolean(ctx.analysis.domain.ambiguous),
  build: (ctx) => {
    const candidates = ctx.analysis.domain.candidates ?? [];
    return {
      options: [
        ...candidates.map((candidate) => ({
          value: candidate.id,
          label: candidate.label,
          hint: candidate.hint,
        })),
        { value: "general", label: "Something else", hint: "Keep the questions general" },
      ],
    };
  },
};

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
 * Collects the option values the user has already chosen, grouped by the field
 * each question configures. Values are checked against the question's own
 * options so tampered or stale answers cannot switch follow-up questions on.
 */
function collectPicks(domainQuestions: DomainQuestion[], answers: Answers): Map<string, Set<string>> {
  const picks = new Map<string, Set<string>>();
  for (const definition of domainQuestions) {
    if (!definition.field) continue;
    const answer = answers[definition.id];
    if (!answer || answer.kind !== "choice") continue;
    const allowed = new Set((definition.options ?? []).map((option) => option.value));
    const bucket = picks.get(definition.field) ?? new Set<string>();
    for (const value of answer.values) {
      if (allowed.has(value)) bucket.add(value);
    }
    if (bucket.size > 0) picks.set(definition.field, bucket);
  }
  return picks;
}

/**
 * Picks the most relevant gaps for the detected project domain, then orders them
 * as a natural conversation. Follow-up questions appear once the answers they
 * depend on are given. Deterministic: the same input and answers always yield
 * the same questions.
 */
export function buildQuestions(analysis: Analysis, answers: Answers = {}): Question[] {
  const domain = domainForAnalysis(analysis);
  const findings = new Map<DimensionId, DimensionFinding>();
  for (const item of analysis.findings) findings.set(item.id, item);

  const picks = collectPicks(domain.questions, answers);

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
    picked: (field, ...values) => {
      const bucket = picks.get(field);
      if (!bucket) return false;
      return values.some((value) => bucket.has(value));
    },
  };

  const domainDefinitions = domain.questions.some((definition) => definition.field === "outcomes")
    ? domain.questions
    : [...domain.questions, FALLBACK_OUTCOMES];
  const definitions = [DOMAIN_DISCOVERY_QUESTION, ...domainDefinitions];

  const candidates = definitions.filter((definition) => (definition.when ? definition.when(ctx) : true));
  const seenIds = new Set<string>();
  const seenFields = new Set<string>();
  const unique = candidates.filter((definition) => {
    if (seenIds.has(definition.id)) return false;
    const fieldKey = definition.field && definition.kind !== "text" ? definition.field : null;
    if (fieldKey) {
      if (seenFields.has(fieldKey)) return false;
      seenFields.add(fieldKey);
    }
    seenIds.add(definition.id);
    return true;
  });

  const discovery = unique.filter((definition) => definition.discovery);
  const base = unique.filter((definition) => !definition.discovery && !definition.followUp);
  const followUps = unique.filter((definition) => !definition.discovery && definition.followUp);

  const rankedBase = [...base].sort((a, b) => b.priority - a.priority).slice(0, LIMITS.maxQuestions);
  const rankedFollowUps = [...followUps].sort((a, b) => b.priority - a.priority).slice(0, LIMITS.maxFollowUps);
  const ranked = [...discovery, ...rankedBase, ...rankedFollowUps];
  ranked.sort((a, b) => a.order - b.order || b.priority - a.priority || a.id.localeCompare(b.id));

  return ranked.map((definition) => toQuestion(definition, ctx));
}

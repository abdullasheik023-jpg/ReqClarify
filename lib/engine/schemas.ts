import { z } from "zod";
import { LIMITS } from "./limits";

export const DIMENSION_IDS = [
  "overview",
  "problem",
  "users",
  "functional",
  "nonFunctional",
  "platform",
  "constraints",
  "integrations",
  "metrics",
  "outcomes",
] as const;

export const dimensionIdSchema = z.enum(DIMENSION_IDS);
export type DimensionId = z.infer<typeof dimensionIdSchema>;

export const DOMAIN_IDS = [
  "home-automation",
  "healthcare",
  "ecommerce",
  "education",
  "software",
  "food-delivery",
  "agriculture",
  "finance",
  "recruitment",
  "social",
  "general",
] as const;

export const domainIdSchema = z.enum(DOMAIN_IDS);
export type DomainId = z.infer<typeof domainIdSchema>;

/** Source used on requirement-level items. "inferred" is produced by the rule engine from context. */
export const sourceSchema = z.enum(["input", "answer", "inferred", "assumed"]);
export type Source = z.infer<typeof sourceSchema>;

/** Source plus "unspecified", used for sections that may have no information at all. */
export const attributionSchema = z.enum(["input", "answer", "inferred", "assumed", "unspecified"]);
export type Attribution = z.infer<typeof attributionSchema>;

export const specificitySchema = z.enum(["vague", "partial", "detailed"]);
export type Specificity = z.infer<typeof specificitySchema>;

export const findingStatusSchema = z.enum(["found", "partial", "missing"]);
export type FindingStatus = z.infer<typeof findingStatusSchema>;

export const dimensionFindingSchema = z.object({
  id: dimensionIdSchema,
  status: findingStatusSchema,
  confidence: z.number().min(0).max(1),
  summary: z.string(),
  evidence: z.array(z.string()),
});
export type DimensionFinding = z.infer<typeof dimensionFindingSchema>;

export const domainCandidateSchema = z.object({
  id: domainIdSchema,
  label: z.string(),
  hint: z.string(),
});
export type DomainCandidate = z.infer<typeof domainCandidateSchema>;

export const domainInfoSchema = z.object({
  id: domainIdSchema,
  label: z.string(),
  confidence: z.number().min(0).max(1),
  evidence: z.array(z.string()),
  matchedSignals: z.array(z.string()),
  /** True when the request fits more than one domain and the user should pick one. */
  ambiguous: z.boolean().optional(),
  /** Ranked domains the request could belong to, most likely first. */
  candidates: z.array(domainCandidateSchema).optional(),
});
export type DomainInfo = z.infer<typeof domainInfoSchema>;

export const featureSignalSchema = z.object({
  id: z.string(),
  name: z.string(),
  evidence: z.string(),
  position: z.number().int(),
});
export type FeatureSignal = z.infer<typeof featureSignalSchema>;

export const constraintKindSchema = z.enum([
  "timeline",
  "budget",
  "team",
  "tech",
  "compliance",
  "hardware",
  "connectivity",
  "safety",
]);
export type ConstraintKind = z.infer<typeof constraintKindSchema>;

export const constraintSignalSchema = z.object({
  kind: constraintKindSchema,
  label: z.string(),
  value: z.string(),
  source: z.enum(["input", "answer"]),
});
export type ConstraintSignal = z.infer<typeof constraintSignalSchema>;

export const platformTypeSchema = z.object({
  id: z.string(),
  label: z.string(),
  noun: z.string(),
});
export type PlatformType = z.infer<typeof platformTypeSchema>;

export const analysisSchema = z.object({
  input: z.string(),
  wordCount: z.number().int(),
  specificity: specificitySchema,
  domain: domainInfoSchema,
  platform: platformTypeSchema,
  features: z.array(featureSignalSchema),
  constraints: z.array(constraintSignalSchema),
  /** Domain-specific named details extracted from the request (for example appliances). */
  context: z.record(z.string(), z.array(z.string())),
  findings: z.array(dimensionFindingSchema),
});
export type Analysis = z.infer<typeof analysisSchema>;

export const questionOptionSchema = z.object({
  value: z.string(),
  label: z.string(),
  hint: z.string().optional(),
});
export type QuestionOption = z.infer<typeof questionOptionSchema>;

export const questionSchema = z.object({
  id: z.string(),
  dimension: dimensionIdSchema,
  kind: z.enum(["single", "multi", "text"]),
  prompt: z.string(),
  help: z.string(),
  options: z.array(questionOptionSchema).optional(),
  placeholder: z.string().optional(),
  allowOther: z.boolean().optional(),
  otherLabel: z.string().optional(),
  maxLength: z.number().int().optional(),
  /** Identifies what the answer configures when the brief is assembled. */
  field: z.string().optional(),
});
export type Question = z.infer<typeof questionSchema>;

export const clarificationPlanSchema = z.object({
  analysis: analysisSchema,
  questions: z.array(questionSchema),
});
export type ClarificationPlan = z.infer<typeof clarificationPlanSchema>;

export const answerSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("choice"),
    values: z.array(z.string().max(80)).max(12),
    other: z.string().max(LIMITS.otherMax).optional(),
  }),
  z.object({
    kind: z.literal("text"),
    text: z.string().max(LIMITS.questionTextMax),
  }),
  z.object({ kind: z.literal("skipped") }),
]);
export type RawAnswer = z.infer<typeof answerSchema>;

export const answersSchema = z.record(z.string().max(80), answerSchema);
export type Answers = z.infer<typeof answersSchema>;

export const inputFieldSchema = z
  .string()
  .trim()
  .min(LIMITS.inputMin, `Please add a little more detail — at least ${LIMITS.inputMin} characters.`)
  .max(LIMITS.inputMax, `Keep the request under ${LIMITS.inputMax} characters.`);

export const analyzeRequestSchema = z.object({
  input: inputFieldSchema,
  answers: answersSchema.optional(),
});
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

export const briefRequestSchema = z.object({
  input: inputFieldSchema,
  answers: answersSchema,
});
export type BriefRequestPayload = z.infer<typeof briefRequestSchema>;

export const briefResponseSchema = z.object({ encoded: z.string() });

export const shareLinkResponseSchema = z.object({
  id: z.string(),
  path: z.string(),
  expiresAt: z.string(),
});
export type ShareLinkResponse = z.infer<typeof shareLinkResponseSchema>;

export const prioritySchema = z.enum(["Must have", "Should have", "To define"]);
export type Priority = z.infer<typeof prioritySchema>;

export const briefRequirementSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  priority: prioritySchema,
  source: sourceSchema,
  /** Short trail back to the original request or the clarification answer. */
  trace: z.string(),
});
export type BriefRequirement = z.infer<typeof briefRequirementSchema>;

export const briefNfrSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  source: sourceSchema,
  trace: z.string(),
});
export type BriefNfr = z.infer<typeof briefNfrSchema>;

export const briefUserSchema = z.object({
  name: z.string(),
  description: z.string(),
  needs: z.array(z.string()),
  source: attributionSchema,
});
export type BriefUser = z.infer<typeof briefUserSchema>;

export const briefConstraintSchema = z.object({
  label: z.string(),
  value: z.string(),
  source: attributionSchema,
});
export type BriefConstraint = z.infer<typeof briefConstraintSchema>;

export const briefTechItemSchema = z.object({
  label: z.string(),
  value: z.string(),
  source: attributionSchema,
});
export type BriefTechItem = z.infer<typeof briefTechItemSchema>;

export const briefIntegrationSchema = z.object({
  name: z.string(),
  detail: z.string(),
  source: attributionSchema,
});
export type BriefIntegration = z.infer<typeof briefIntegrationSchema>;

export const briefOutcomesSchema = z.object({
  summary: z.string(),
  source: attributionSchema,
});
export type BriefOutcomes = z.infer<typeof briefOutcomesSchema>;

export const briefMetricSchema = z.object({
  id: z.string(),
  metric: z.string(),
  detail: z.string(),
  source: attributionSchema,
});
export type BriefMetric = z.infer<typeof briefMetricSchema>;

export const briefAssumptionSchema = z.object({
  dimension: dimensionIdSchema,
  kind: z.enum(["assumption", "inferred"]),
  statement: z.string(),
});
export type BriefAssumption = z.infer<typeof briefAssumptionSchema>;

export const completenessRowSchema = z.object({
  id: dimensionIdSchema,
  label: z.string(),
  status: findingStatusSchema,
  source: attributionSchema,
  note: z.string(),
});
export type CompletenessRow = z.infer<typeof completenessRowSchema>;

export const completenessSchema = z.object({
  score: z.number().int().min(0).max(100),
  summary: z.string(),
  rows: z.array(completenessRowSchema),
});
export type Completeness = z.infer<typeof completenessSchema>;

export const briefSchema = z.object({
  version: z.literal(2),
  title: z.string(),
  generatedAt: z.string(),
  engine: z.object({ id: z.string(), label: z.string(), version: z.string() }),
  domain: z.object({ id: domainIdSchema, label: z.string() }),
  overview: z.string(),
  originalRequest: z.string(),
  problem: z.object({ statement: z.string(), source: attributionSchema }),
  targetUsers: z.array(briefUserSchema),
  functionalRequirements: z.array(briefRequirementSchema),
  nonFunctionalRequirements: z.array(briefNfrSchema),
  technology: z.object({
    summary: z.string(),
    items: z.array(briefTechItemSchema),
  }),
  constraints: z.array(briefConstraintSchema),
  integrations: z.array(briefIntegrationSchema),
  expectedOutcomes: briefOutcomesSchema,
  successMetrics: z.array(briefMetricSchema),
  assumptions: z.array(briefAssumptionSchema),
  openQuestions: z.array(z.string()),
  completeness: completenessSchema,
  meta: z.object({
    inputExcerpt: z.string(),
    specificity: specificitySchema,
    questionsAsked: z.number().int(),
    questionsAnswered: z.number().int(),
    featuresDetected: z.array(z.string()),
    reportVersion: z.string(),
  }),
});
export type ProjectBrief = z.infer<typeof briefSchema>;

import { z } from "zod";
import { LIMITS } from "./limits";

export const DIMENSION_IDS = [
  "platform",
  "audience",
  "problem",
  "features",
  "accounts",
  "integrations",
  "quality",
  "outcomes",
  "constraints",
  "scope",
] as const;

export const dimensionIdSchema = z.enum(DIMENSION_IDS);
export type DimensionId = z.infer<typeof dimensionIdSchema>;

export const sourceSchema = z.enum(["input", "answer", "assumed"]);
export type Source = z.infer<typeof sourceSchema>;

/** Source plus "unspecified", used for sections that may have no information at all. */
export const attributionSchema = z.enum(["input", "answer", "assumed", "unspecified"]);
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

export const featureSignalSchema = z.object({
  id: z.string(),
  name: z.string(),
  evidence: z.string(),
  position: z.number().int(),
});
export type FeatureSignal = z.infer<typeof featureSignalSchema>;

export const constraintKindSchema = z.enum(["timeline", "budget", "team", "tech", "compliance"]);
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
  platform: platformTypeSchema,
  features: z.array(featureSignalSchema),
  constraints: z.array(constraintSignalSchema),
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

export const analyzeRequestSchema = z.object({ input: inputFieldSchema });
export type AnalyzeRequest = z.infer<typeof analyzeRequestSchema>;

export const briefRequestSchema = z.object({
  input: inputFieldSchema,
  answers: answersSchema,
});
export type BriefRequestPayload = z.infer<typeof briefRequestSchema>;

export const briefResponseSchema = z.object({ encoded: z.string() });

export const prioritySchema = z.enum(["Must have", "Should have", "To define"]);
export type Priority = z.infer<typeof prioritySchema>;

export const briefRequirementSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  priority: prioritySchema,
  source: sourceSchema,
});
export type BriefRequirement = z.infer<typeof briefRequirementSchema>;

export const briefNfrSchema = z.object({
  id: z.string(),
  title: z.string(),
  detail: z.string(),
  source: sourceSchema,
});
export type BriefNfr = z.infer<typeof briefNfrSchema>;

export const briefUserSchema = z.object({
  name: z.string(),
  description: z.string(),
  needs: z.array(z.string()),
});
export type BriefUser = z.infer<typeof briefUserSchema>;

export const briefConstraintSchema = z.object({
  label: z.string(),
  value: z.string(),
  source: attributionSchema,
});
export type BriefConstraint = z.infer<typeof briefConstraintSchema>;

export const briefOutcomesSchema = z.object({
  summary: z.string(),
  measures: z.array(z.string()),
  source: attributionSchema,
});

export const briefAssumptionSchema = z.object({
  dimension: dimensionIdSchema,
  statement: z.string(),
});
export type BriefAssumption = z.infer<typeof briefAssumptionSchema>;

export const briefSchema = z.object({
  version: z.literal(1),
  title: z.string(),
  generatedAt: z.string(),
  engine: z.object({ id: z.string(), label: z.string() }),
  overview: z.string(),
  problem: z.object({ statement: z.string(), source: attributionSchema }),
  targetUsers: z.array(briefUserSchema),
  functionalRequirements: z.array(briefRequirementSchema),
  nonFunctionalRequirements: z.array(briefNfrSchema),
  constraints: z.array(briefConstraintSchema),
  expectedOutcomes: briefOutcomesSchema,
  assumptions: z.array(briefAssumptionSchema),
  openQuestions: z.array(z.string()),
  meta: z.object({
    inputExcerpt: z.string(),
    specificity: specificitySchema,
    questionsAsked: z.number().int(),
    questionsAnswered: z.number().int(),
    featuresDetected: z.array(z.string()),
  }),
});
export type ProjectBrief = z.infer<typeof briefSchema>;

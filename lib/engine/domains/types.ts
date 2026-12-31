import type {
  Analysis,
  Attribution,
  ConstraintKind,
  DimensionFinding,
  DimensionId,
  DomainId,
  FeatureSignal,
  PlatformType,
  Priority,
  Question,
  QuestionOption,
} from "../schemas";

export interface FeatureContext {
  input: string;
  entities: Record<string, string[]>;
}

export interface DomainFeature {
  id: string;
  name: string;
  patterns: RegExp[];
  detail: string | ((ctx: FeatureContext) => string);
  need: string;
  metric?: { metric: string; detail: string };
  internal?: boolean;
  priority?: Priority;
}

export interface DomainNfr {
  id: string;
  title: string;
  detail: string;
}

export interface DomainMetric {
  id: string;
  metric: string;
  detail: string;
}

export interface DomainConstraintSlot {
  label: string;
  kind: ConstraintKind;
  /** Value used when neither the request nor the answers specify this constraint. */
  missing: string;
}

export interface OptionDraft {
  title: string;
  detail: string;
  priority?: Priority;
  need?: string;
  metric?: { metric: string; detail: string };
}

export interface UserOptionDraft {
  name: string;
  description: string;
  needs?: string[];
}

export interface TechOptionDraft {
  label: string;
  value: string;
}

export interface IntegrationOptionDraft {
  name: string;
  detail: string;
}

export interface MetricOptionDraft {
  metric: string;
  detail: string;
}

export interface DomainAnswerMaps {
  /** field -> option value -> functional requirement */
  features?: Record<string, Record<string, OptionDraft>>;
  /** field -> option value -> non-functional requirement */
  nfrs?: Record<string, Record<string, OptionDraft & { replaces?: string[] }>>;
  /** field -> option value -> target user */
  users?: Record<string, Record<string, UserOptionDraft>>;
  /** field -> option value -> technology / hardware item */
  technology?: Record<string, Record<string, TechOptionDraft>>;
  /** field -> option value -> integration or dependency */
  integrations?: Record<string, Record<string, IntegrationOptionDraft>>;
  /** field -> option value -> success metric */
  metrics?: Record<string, Record<string, MetricOptionDraft>>;
  /** field -> option value -> constraint row */
  constraints?: Record<string, Record<string, { label: string; value: string }>>;
  /** Option values that mean "nothing to add" for a field (for example "none" or "not-decided"). */
  ignored?: Record<string, string[]>;
}

export interface QuestionContext {
  input: string;
  analysis: Analysis;
  featureIds: Set<string>;
  constraintKinds: Set<ConstraintKind>;
  entities: Record<string, string[]>;
  finding: (id: DimensionId) => DimensionFinding;
  /**
   * True when the answers given so far for `field` include any of `values`.
   * Drives follow-up questions that only make sense after an earlier choice.
   */
  picked: (field: string, ...values: string[]) => boolean;
}

export interface DomainQuestion {
  id: string;
  field: string;
  dimension: DimensionId;
  /** Conversation position. */
  order: number;
  /** Higher priority questions win when there are more gaps than slots. */
  priority: number;
  kind: Question["kind"];
  prompt: string;
  help: string;
  options?: QuestionOption[];
  placeholder?: string;
  allowOther?: boolean;
  otherLabel?: string;
  maxLength?: number;
  /** Defaults to true. */
  when?: (ctx: QuestionContext) => boolean;
  /** Optional dynamic overrides, e.g. a prompt that names detected items. */
  build?: (ctx: QuestionContext) => Partial<Question>;
  /**
   * Marks a question that only appears after an earlier answer. Follow-ups are
   * added on top of the base question budget so they never push out a core
   * question such as constraints.
   */
  followUp?: boolean;
  /**
   * Marks a question asked before the domain is settled (for example which
   * domain an ambiguous request belongs to). Discovery questions do not use up
   * the base question budget.
   */
  discovery?: boolean;
}

export interface DomainTextContext {
  input: string;
  features: FeatureSignal[];
  entities: Record<string, string[]>;
  platform: PlatformType;
  featureNames: string[];
  aiPowered: boolean;
}

export interface DomainDefinition {
  id: DomainId;
  label: string;
  /** Short description of the domain shown in the analysis panel. */
  summary: string;
  signals: { pattern: RegExp; weight: number; label: string }[];
  features: DomainFeature[];
  nfrs: DomainNfr[];
  metrics: DomainMetric[];
  constraints: DomainConstraintSlot[];
  defaultAudience: { name: string; description: string; needs: string[] };
  audienceOptions: QuestionOption[];
  audienceProfiles: Record<string, UserOptionDraft>;
  questions: DomainQuestion[];
  answers: DomainAnswerMaps;
  problem: (ctx: DomainTextContext) => string;
  outcome: (ctx: DomainTextContext) => string;
  title: (ctx: DomainTextContext) => string;
  /** Proposed technology items that depend on the domain and request. */
  technology: (ctx: DomainTextContext) => { label: string; value: string; source: Attribution }[];
  /** Domain-specific open questions used when a dimension is still unspecified. */
  openQuestions: Partial<Record<DimensionId, string[]>>;
  extractEntities?: (input: string) => Record<string, string[]>;
}

export function splitList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

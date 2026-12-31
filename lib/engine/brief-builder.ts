import { detectAudiences, parseConstraints } from "./analyzer";
import {
  AUDIENCE_PROFILES,
  FEATURE_BY_ID,
  INTEGRATION_REQUIREMENTS,
  OUTCOMES_DEFINITIONS,
  PLATFORM_BY_ID,
  PLATFORM_DETAILS,
  QUALITY_DEFINITIONS,
  SCOPE_DEFINITIONS,
  type AudienceProfile,
  type FeatureDefinition,
} from "./catalog";
import { DIMENSIONS } from "./dimensions";
import { LIMITS } from "./limits";
import type {
  Analysis,
  Answers,
  Attribution,
  BriefAssumption,
  BriefConstraint,
  BriefNfr,
  BriefRequirement,
  BriefUser,
  ConstraintKind,
  ConstraintSignal,
  DimensionId,
  PlatformType,
  Priority,
  ProjectBrief,
  Question,
  Source,
} from "./schemas";
import {
  capitalize,
  ensurePeriod,
  ensureSentence,
  joinList,
  lowerFirst,
  quoteExcerpt,
  truncate,
  withArticle,
} from "./text";

type ResolvedAnswer =
  | { kind: "choice"; values: string[]; other?: string }
  | { kind: "text"; text: string }
  | { kind: "skipped" };

export interface BuildBriefArgs {
  analysis: Analysis;
  questions: Question[];
  answers: Answers;
  engine: { id: string; label: string };
}

const QUALITY_ORDER = ["fast", "scale", "security", "accessibility", "realtime", "offline", "uptime"];

function resolveAnswers(questions: Question[], answers: Answers): Map<DimensionId, ResolvedAnswer> {
  const resolved = new Map<DimensionId, ResolvedAnswer>();
  for (const question of questions) {
    const raw = answers[question.id];
    if (!raw) continue;
    if (raw.kind === "skipped") {
      resolved.set(question.dimension, { kind: "skipped" });
      continue;
    }
    if (raw.kind === "text") {
      const text = raw.text.trim();
      resolved.set(question.dimension, text.length >= 2 ? { kind: "text", text } : { kind: "skipped" });
      continue;
    }
    const allowed = new Set((question.options ?? []).map((option) => option.value));
    const values = raw.values.filter((value) => allowed.has(value));
    const other = raw.other?.trim() || undefined;
    if (values.length === 0 && !other) {
      resolved.set(question.dimension, { kind: "skipped" });
      continue;
    }
    resolved.set(question.dimension, { kind: "choice", values, other });
  }
  return resolved;
}

function numbered(prefix: string, index: number): string {
  return `${prefix}-${String(index + 1).padStart(2, "0")}`;
}

export function buildBrief({ analysis, questions, answers, engine }: BuildBriefArgs): ProjectBrief {
  const input = analysis.input;
  const resolved = resolveAnswers(questions, answers);
  const findingFor = (id: DimensionId) => analysis.findings.find((finding) => finding.id === id);

  /* ----------------------------- Scope & answers ---------------------------- */

  const featuresAnswer = resolved.get("features");
  const accountsAnswer = resolved.get("accounts");
  const integrationsAnswer = resolved.get("integrations");
  const qualityAnswer = resolved.get("quality");
  const outcomesAnswer = resolved.get("outcomes");
  const problemAnswer = resolved.get("problem");
  const audienceAnswer = resolved.get("audience");
  const platformAnswer = resolved.get("platform");
  const constraintAnswer = resolved.get("constraints");
  const scopeAnswer = resolved.get("scope");

  const scopeValue = scopeAnswer?.kind === "choice" ? scopeAnswer.values[0] : undefined;
  const scopeDef = scopeValue ? SCOPE_DEFINITIONS[scopeValue] : undefined;
  const softerPriorities = scopeDef?.softerPriorities ?? false;

  /* -------------------------------- Features -------------------------------- */

  const detectedIds = new Set(analysis.features.map((feature) => feature.id));
  const selectedIds = (
    featuresAnswer?.kind === "choice"
      ? featuresAnswer.values.filter((value) => !detectedIds.has(value) && FEATURE_BY_ID[value])
      : []
  ) as string[];

  const featureDefs: { def: FeatureDefinition; source: Source }[] = [];
  for (const signal of analysis.features) {
    const def = FEATURE_BY_ID[signal.id];
    if (def) featureDefs.push({ def, source: "input" });
  }
  for (const id of selectedIds) {
    const def = FEATURE_BY_ID[id];
    if (def && !featureDefs.some((item) => item.def.id === def.id)) featureDefs.push({ def, source: "answer" });
  }

  /* -------------------------------- Platform -------------------------------- */

  let platform: PlatformType = analysis.platform;
  let platformSource: Attribution = analysis.platform.id !== "unknown" ? "input" : "assumed";
  let platformConstraint: string | null = null;

  if (platformAnswer?.kind === "choice") {
    const chosenId = platformAnswer.values[0];
    if (chosenId && PLATFORM_BY_ID[chosenId]) {
      platform = PLATFORM_BY_ID[chosenId];
      platformSource = "answer";
    } else if (platformAnswer.other) {
      platform = { id: "custom", label: truncate(platformAnswer.other, 60), noun: "project" };
      platformSource = "answer";
      platformConstraint = ensurePeriod(`Platform — ${platformAnswer.other.trim()}`);
    }
  }

  const platformFinding = findingFor("platform");
  if (platformSource === "input" && platformFinding && platformFinding.status !== "found") {
    platformSource = "assumed";
  }
  if (platformSource === "assumed" && platform.id === "unknown") {
    platform = PLATFORM_BY_ID["web-app"];
  }

  const platformDetail = PLATFORM_DETAILS[platform.id];
  const platformValue =
    platformSource === "assumed"
      ? "Not specified — a responsive web application is assumed."
      : (platformConstraint ?? platformDetail?.constraint ?? `Platform — ${ensurePeriod(platform.label)}`);

  /* ------------------------------ Target users ------------------------------ */

  const buildNeeds = (kind: AudienceProfile["kind"]): string[] => {
    const all = featureDefs.map((item) => item.def);
    let pool = all;
    if (kind === "internal") {
      const internal = all.filter((feature) => feature.internal);
      pool = internal.length > 0 ? [...internal, ...all.filter((feature) => !feature.internal)] : all;
    } else {
      const external = all.filter((feature) => !feature.internal);
      pool = external.length > 0 ? external : all;
    }
    const needs: string[] = [];
    for (const feature of pool) {
      if (!needs.includes(feature.need)) needs.push(feature.need);
      if (needs.length >= 4) break;
    }
    return needs;
  };

  const toUser = (profile: AudienceProfile): BriefUser => ({
    name: profile.name,
    description: profile.description,
    needs: buildNeeds(profile.kind),
  });

  let targetUsers: BriefUser[] = [];
  if (audienceAnswer?.kind === "choice") {
    const value = audienceAnswer.values[0];
    if (value === "customers" && AUDIENCE_PROFILES.customers) targetUsers = [toUser(AUDIENCE_PROFILES.customers)];
    else if (value === "staff" && AUDIENCE_PROFILES.staff) targetUsers = [toUser(AUDIENCE_PROFILES.staff)];
    else if (value === "both") targetUsers = [toUser(AUDIENCE_PROFILES.customers), toUser(AUDIENCE_PROFILES.staff)];
    else if (value === "public" && AUDIENCE_PROFILES.public) targetUsers = [toUser(AUDIENCE_PROFILES.public)];
    else if (value === "partners" && AUDIENCE_PROFILES.partners) targetUsers = [toUser(AUDIENCE_PROFILES.partners)];
    else if (audienceAnswer.other) {
      targetUsers = [
        {
          name: capitalize(truncate(audienceAnswer.other, 60)),
          description: "As described in your answer.",
          needs: buildNeeds("external"),
        },
      ];
    }
  }

  const detectedAudience = detectAudiences(input);
  if (targetUsers.length === 0 && detectedAudience.specific.length > 0) {
    targetUsers = detectedAudience.specific.slice(0, 2).map((item) => ({
      name: item.label,
      description: "Named in your request as the people involved.",
      needs: buildNeeds(item.key === "staff" || item.key === "managers" ? "internal" : "external"),
    }));
  }
  if (targetUsers.length === 0 && detectedAudience.generic.length > 0) {
    targetUsers = [
      {
        name: "Users — to be confirmed",
        description: "Your request mentions users, but not which group they belong to.",
        needs: buildNeeds("external"),
      },
    ];
  }
  if (targetUsers.length === 0) {
    targetUsers = [
      {
        name: "Primary users — to be confirmed",
        description: "No specific audience was named in the request or the answers.",
        needs: buildNeeds("external"),
      },
    ];
  }

  // Staff sign-in answers imply an internal audience even when the request only named customers.
  const accountValues = accountsAnswer?.kind === "choice" ? accountsAnswer.values : [];
  const staffSignIn = accountValues.includes("staff") || accountValues.includes("admins");
  if (staffSignIn && AUDIENCE_PROFILES.staff && !targetUsers.some((user) => /staff|team|admin/i.test(user.name))) {
    const hasInternalFeature = featureDefs.some((item) => item.def.internal);
    targetUsers = [
      ...targetUsers,
      {
        ...toUser(AUDIENCE_PROFILES.staff),
        needs: hasInternalFeature
          ? buildNeeds("internal")
          : [
              "Sign in to a protected workspace",
              "Manage day-to-day work without asking a developer",
              "See what is happening at a glance",
            ],
      },
    ];
  }

  /* --------------------------------- Problem -------------------------------- */

  const problemFinding = findingFor("problem");
  let problem: ProjectBrief["problem"];
  if (problemAnswer?.kind === "text") {
    problem = { statement: ensureSentence(problemAnswer.text), source: "answer" };
  } else if (problemFinding && problemFinding.status === "found" && problemFinding.evidence[0]) {
    problem = {
      statement: `The request describes the current pain: ${quoteExcerpt(problemFinding.evidence[0])}`,
      source: "input",
    };
  } else {
    problem = {
      statement: "Not stated yet. Confirm the specific pain this project addresses before committing to scope.",
      source: "unspecified",
    };
  }

  /* ------------------------- Functional requirements ------------------------ */

  const frDrafts: { title: string; detail: string; priority: Priority; source: Source }[] = [];

  for (const signal of analysis.features) {
    const def = FEATURE_BY_ID[signal.id];
    if (def) frDrafts.push({ title: def.name, detail: def.requirement, priority: "Must have", source: "input" });
  }

  if (featuresAnswer?.kind === "choice") {
    for (const value of featuresAnswer.values) {
      if (detectedIds.has(value)) continue;
      const def = FEATURE_BY_ID[value];
      if (!def) continue;
      frDrafts.push({
        title: def.name,
        detail: def.requirement,
        priority: softerPriorities ? "Should have" : "Must have",
        source: "answer",
      });
    }
    if (featuresAnswer.other) {
      frDrafts.push({
        title: truncate(capitalize(featuresAnswer.other), 70),
        detail: "Requested in your answer. Define the exact behaviour and acceptance criteria before estimating.",
        priority: "Should have",
        source: "answer",
      });
    }
  }

  if (accountsAnswer?.kind === "choice") {
    const values = new Set(accountsAnswer.values);
    if (values.has("everyone") && !frDrafts.some((draft) => draft.title === FEATURE_BY_ID.accounts.name)) {
      frDrafts.push({
        title: "Accounts & sign-in for customers",
        detail: "Customers create an account, sign in securely, and can only see and edit their own data.",
        priority: "Must have",
        source: "answer",
      });
    }
    if (values.has("staff")) {
      frDrafts.push({
        title: "Staff sign-in & permissions",
        detail: "Staff sign in to a protected workspace; what each person can see and change is limited by role.",
        priority: "Must have",
        source: "answer",
      });
    }
    if (values.has("admins")) {
      frDrafts.push({
        title: "Administrator access",
        detail: "A small number of administrators can sign in to manage records, users, and settings.",
        priority: "Should have",
        source: "answer",
      });
    }
    if (accountsAnswer.other) {
      frDrafts.push({
        title: `Access for: ${truncate(accountsAnswer.other, 60)}`,
        detail: "Sign-in is limited to the people described in your answer. Confirm exact roles and permissions before build.",
        priority: "Should have",
        source: "answer",
      });
    }
  }

  if (integrationsAnswer?.kind === "choice") {
    for (const value of integrationsAnswer.values) {
      if (value === "none") continue;
      const requirement = INTEGRATION_REQUIREMENTS[value];
      if (!requirement) continue;
      if (requirement.featureId) {
        const def = FEATURE_BY_ID[requirement.featureId];
        if (!def) continue;
        if (frDrafts.some((draft) => draft.title === def.name)) continue;
        frDrafts.push({ title: def.name, detail: def.requirement, priority: "Must have", source: "answer" });
      } else {
        frDrafts.push({ title: requirement.title, detail: requirement.detail, priority: "Should have", source: "answer" });
      }
    }
    if (integrationsAnswer.other) {
      frDrafts.push({
        title: `Integration: ${truncate(integrationsAnswer.other, 60)}`,
        detail: "Connect to the tool described in your answer. Confirm what data moves, in which direction, and how often.",
        priority: "Should have",
        source: "answer",
      });
    }
  }

  if (frDrafts.length === 0) {
    frDrafts.push({
      title: "Core workflow — to be defined",
      detail: "No concrete capability was described. Identify the single most important task a user must complete and write it here before estimating.",
      priority: "To define",
      source: "assumed",
    });
  }

  const functionalRequirements: BriefRequirement[] = frDrafts.map((draft, index) => ({
    id: numbered("FR", index),
    title: draft.title,
    detail: ensurePeriod(draft.detail),
    priority: draft.priority,
    source: draft.source,
  }));

  /* -------------------------------- Constraints ------------------------------ */

  const constraintText = constraintAnswer?.kind === "text" ? constraintAnswer.text : "";
  const answerConstraints = constraintText ? parseConstraints(constraintText, "answer") : [];
  const mergedConstraints = new Map<ConstraintKind, ConstraintSignal>();
  for (const item of analysis.constraints) mergedConstraints.set(item.kind, item);
  for (const item of answerConstraints) mergedConstraints.set(item.kind, item);

  const constraintRow = (
    label: string,
    kind: ConstraintKind,
    fallback: string,
  ): BriefConstraint => {
    const found = mergedConstraints.get(kind);
    return found
      ? { label, value: ensureSentence(found.value), source: found.source }
      : { label, value: fallback, source: "unspecified" };
  };

  const constraints: BriefConstraint[] = [
    { label: "Platform", value: platformValue, source: platformSource },
    constraintRow("Timeline", "timeline", "Not specified — confirm the target launch date."),
    constraintRow("Budget", "budget", "Not specified — confirm the budget range."),
    constraintRow("Team & capacity", "team", "Not specified — confirm who will build and maintain it."),
    constraintRow("Technology", "tech", "Not specified — confirm any existing stack or tools it must fit."),
    constraintRow("Compliance", "compliance", "Not specified — confirm any legal or industry obligations."),
  ];

  if (scopeDef) {
    constraints.push({ label: "Release scope", value: scopeDef.constraint, source: "answer" });
  } else {
    const scopeFinding = findingFor("scope");
    if (scopeFinding?.status === "found" && scopeFinding.evidence[0]) {
      constraints.push({
        label: "Release scope",
        value: `Suggested by your request: ${quoteExcerpt(scopeFinding.evidence[0])}`,
        source: "input",
      });
    } else {
      constraints.push({
        label: "Release scope",
        value: "Not specified — requirements are written for a first release.",
        source: "unspecified",
      });
    }
  }

  if (accountsAnswer?.kind === "choice" && accountsAnswer.values.includes("none")) {
    constraints.push({
      label: "Accounts",
      value: "No sign-in in the first release — everything works without an account.",
      source: "answer",
    });
  }

  if (constraintText && answerConstraints.length === 0) {
    constraints.push({ label: "Stated constraint", value: ensureSentence(constraintText), source: "answer" });
  }

  /* -------------------------- Non-functional requirements ------------------- */

  const selectedQuality = new Set(qualityAnswer?.kind === "choice" ? qualityAnswer.values : []);
  const nfrDrafts: { title: string; detail: string; source: Source }[] = [];

  for (const key of QUALITY_ORDER) {
    const definition = QUALITY_DEFINITIONS[key];
    if (selectedQuality.has(key) && definition) {
      nfrDrafts.push({ title: definition.title, detail: definition.detail, source: "answer" });
    }
  }
  if (!selectedQuality.has("fast")) {
    nfrDrafts.push({
      title: "Performance baseline",
      detail: "Primary screens become usable within about 2.5 seconds on a mid-range phone over 4G.",
      source: "assumed",
    });
  }
  if (!selectedQuality.has("accessibility")) {
    nfrDrafts.push({
      title: "Accessibility baseline",
      detail: "Meets WCAG 2.1 AA: keyboard operable, labelled controls, visible focus states, and sufficient colour contrast.",
      source: "assumed",
    });
  }
  if (!selectedQuality.has("security")) {
    nfrDrafts.push({
      title: "Security & privacy baseline",
      detail: "Access is checked on the server, personal data is encrypted in transit, and only the data actually needed is collected.",
      source: "assumed",
    });
  }
  nfrDrafts.push({
    title: "Responsive layout",
    detail: "Layouts work from 360px phones up to desktop screens without horizontal scrolling or zooming.",
    source: "assumed",
  });

  const compliance = mergedConstraints.get("compliance");
  if (compliance) {
    nfrDrafts.push({
      title: `Compliance: ${compliance.value}`,
      detail: `The build must satisfy ${compliance.value}. Confirm the specific obligations and the evidence needed before launch.`,
      source: compliance.source,
    });
  }

  const nonFunctionalRequirements: BriefNfr[] = nfrDrafts.map((draft, index) => ({
    id: numbered("NFR", index),
    title: draft.title,
    detail: ensurePeriod(draft.detail),
    source: draft.source,
  }));

  /* ----------------------------- Expected outcomes -------------------------- */

  const featureMeasures = featureDefs
    .map((item) => item.def.measure)
    .filter((measure): measure is string => Boolean(measure));

  const withFeatureMeasures = (base: string[]): string[] => {
    const measures = [...base];
    for (const measure of featureMeasures) {
      if (!measures.includes(measure) && measures.length < 4) measures.push(measure);
    }
    return measures;
  };

  const outcomeFinding = findingFor("outcomes");
  let expectedOutcomes: ProjectBrief["expectedOutcomes"];

  if (outcomesAnswer?.kind === "choice") {
    const definition = outcomesAnswer.values[0] ? OUTCOMES_DEFINITIONS[outcomesAnswer.values[0]] : undefined;
    if (definition) {
      expectedOutcomes = {
        summary: outcomesAnswer.other
          ? `${definition.summary} Specifically: ${ensurePeriod(outcomesAnswer.other)}`
          : definition.summary,
        measures: withFeatureMeasures(definition.measures),
        source: "answer",
      };
    } else if (outcomesAnswer.other) {
      expectedOutcomes = {
        summary: ensureSentence(outcomesAnswer.other),
        measures: withFeatureMeasures([]),
        source: "answer",
      };
    } else {
      expectedOutcomes = {
        summary: "Success measures were not defined.",
        measures: withFeatureMeasures([]),
        source: "unspecified",
      };
    }
  } else if (outcomeFinding?.status === "found" && outcomeFinding.evidence[0]) {
    expectedOutcomes = {
      summary: `Your request states the goal: ${quoteExcerpt(outcomeFinding.evidence[0])}`,
      measures: withFeatureMeasures([]),
      source: "input",
    };
  } else {
    expectedOutcomes = {
      summary: "Not defined yet. Agree how the first release will be judged before build starts.",
      measures: withFeatureMeasures([]),
      source: "unspecified",
    };
  }

  /* ---------------------- Assumptions & open questions ---------------------- */

  const assumptions: BriefAssumption[] = [];
  const openQuestions: string[] = [];
  const addOpenQuestion = (question: string) => {
    if (!openQuestions.includes(question)) openQuestions.push(question);
  };

  for (const dimension of DIMENSIONS) {
    const answer = resolved.get(dimension.id);
    if (answer && answer.kind !== "skipped") continue;

    const question = questions.find((item) => item.dimension === dimension.id);
    if (answer?.kind === "skipped") {
      assumptions.push({
        dimension: dimension.id,
        statement: `You skipped “${question?.prompt ?? dimension.openQuestion}” — ${lowerFirst(dimension.assumption)}`,
      });
      addOpenQuestion(dimension.openQuestion);
      continue;
    }

    const finding = findingFor(dimension.id);
    if (finding && finding.status !== "found") {
      assumptions.push({ dimension: dimension.id, statement: dimension.assumption });
      addOpenQuestion(dimension.openQuestion);
    }
  }

  const constraintsAnswered = constraintAnswer?.kind === "text";
  if (constraintsAnswered) {
    if (!mergedConstraints.has("timeline")) addOpenQuestion("What is the target launch date?");
    if (!mergedConstraints.has("budget")) addOpenQuestion("What budget range is available?");
    if (!mergedConstraints.has("team")) addOpenQuestion("Who will build and maintain it?");
  }

  /* ---------------------------------- Overview ------------------------------ */

  const userNames = targetUsers
    .filter((user) => !/to be confirmed/i.test(user.name))
    .map((user) => lowerFirst(user.name));
  const requirementTitles = frDrafts.filter((draft) => draft.source !== "assumed").map((draft) => lowerFirst(draft.title));
  const typeLabel = platform.label === "Not specified" ? "project" : platform.label.toLowerCase();

  const overviewParts: string[] = [];
  let opening = `This brief describes ${withArticle(typeLabel)}`;
  if (userNames.length > 0) opening += ` for ${joinList(userNames)}`;
  if (requirementTitles.length > 0) opening += `, centred on ${joinList(requirementTitles.slice(0, 3))}`;
  overviewParts.push(ensurePeriod(opening));

  if (scopeDef) {
    overviewParts.push(scopeDef.overview);
  } else if (platformSource === "assumed") {
    overviewParts.push(
      "Platform and release scope are not yet confirmed, so the requirements below are written for a sensible first release.",
    );
  }

  if (expectedOutcomes.source === "answer") {
    overviewParts.push(ensurePeriod(`Success is defined as: ${lowerFirst(expectedOutcomes.summary)}`));
  }

  /* ----------------------------------- Title -------------------------------- */

  const topFeature = featureDefs[0]?.def;
  const title = topFeature
    ? `${capitalize(topFeature.name)} ${platform.noun}`
    : `${platform.label === "Not specified" ? "Project" : platform.label} brief`;

  /* ------------------------------------ Meta -------------------------------- */

  const questionsAnswered = questions.filter((question) => {
    const answer = resolved.get(question.dimension);
    return Boolean(answer) && answer?.kind !== "skipped";
  }).length;

  return {
    version: 1,
    title,
    generatedAt: new Date().toISOString(),
    engine,
    overview: overviewParts.join(" "),
    problem,
    targetUsers,
    functionalRequirements,
    nonFunctionalRequirements,
    constraints,
    expectedOutcomes,
    assumptions,
    openQuestions: openQuestions.slice(0, LIMITS.maxOpenQuestions),
    meta: {
      inputExcerpt: truncate(input.replace(/\s+/g, " "), 280),
      specificity: analysis.specificity,
      questionsAsked: questions.length,
      questionsAnswered,
      featuresDetected: analysis.features.map((feature) => feature.name),
    },
  };
}

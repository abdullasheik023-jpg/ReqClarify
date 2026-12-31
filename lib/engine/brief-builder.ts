import { detectAiMention, detectAudiences, domainForAnalysis, parseConstraints } from "./analyzer";
import { PLATFORM_DETAILS } from "./catalog";
import { OUTCOME_DEFINITIONS } from "./domains/general";
import type { DomainDefinition, DomainTextContext } from "./domains/types";
import { DIMENSION_BY_ID, DIMENSIONS } from "./dimensions";
import { LIMITS } from "./limits";
import type {
  Analysis,
  Answers,
  Attribution,
  BriefAssumption,
  BriefConstraint,
  BriefIntegration,
  BriefMetric,
  BriefNfr,
  BriefRequirement,
  BriefTechItem,
  BriefUser,
  CompletenessRow,
  ConstraintKind,
  DimensionId,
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

export const REPORT_VERSION = "1.0";

type ResolvedAnswer =
  | { kind: "choice"; values: string[]; other?: string }
  | { kind: "text"; text: string }
  | { kind: "skipped" };

export interface BuildBriefArgs {
  analysis: Analysis;
  questions: Question[];
  answers: Answers;
  engine: { id: string; label: string; version: string };
}

interface FrDraft {
  title: string;
  detail: string;
  priority: Priority;
  source: Source;
  trace: string;
  need?: string;
}

interface NfrDraft {
  id?: string;
  title: string;
  detail: string;
  source: Source;
  trace: string;
}

interface MetricDraft {
  metric: string;
  detail: string;
  source: Attribution;
}

const CONSTRAINT_LABELS: Record<ConstraintKind, string> = {
  timeline: "Timeline",
  budget: "Budget",
  team: "Team & capacity",
  tech: "Technology",
  compliance: "Compliance",
  hardware: "Hardware",
  connectivity: "Connectivity",
  safety: "Safety",
};

function numbered(prefix: string, index: number): string {
  return `${prefix}-${String(index + 1).padStart(2, "0")}`;
}

function resolveAnswers(questions: Question[], answers: Answers): Map<string, ResolvedAnswer> {
  const resolved = new Map<string, ResolvedAnswer>();
  for (const question of questions) {
    const raw = answers[question.id];
    if (!raw) continue;
    if (raw.kind === "skipped") {
      resolved.set(question.id, { kind: "skipped" });
      continue;
    }
    if (raw.kind === "text") {
      const text = raw.text.trim();
      resolved.set(question.id, text.length >= 2 ? { kind: "text", text } : { kind: "skipped" });
      continue;
    }
    const allowed = new Set((question.options ?? []).map((option) => option.value));
    const values = raw.values.filter((value) => allowed.has(value));
    const other = raw.other?.trim() || undefined;
    if (values.length === 0 && !other) {
      resolved.set(question.id, { kind: "skipped" });
      continue;
    }
    resolved.set(question.id, { kind: "choice", values, other });
  }
  return resolved;
}

export function buildBrief({ analysis, questions, answers, engine }: BuildBriefArgs): ProjectBrief {
  const input = analysis.input;
  const domain: DomainDefinition = domainForAnalysis(analysis);
  const resolved = resolveAnswers(questions, answers);

  const fieldEntries = new Map<
    string,
    { question: Question; answer: Exclude<ResolvedAnswer, { kind: "skipped" }> }
  >();
  const skippedQuestions: Question[] = [];
  for (const question of questions) {
    const answer = resolved.get(question.id);
    if (!answer) continue;
    if (answer.kind === "skipped") {
      skippedQuestions.push(question);
      continue;
    }
    if (question.field) fieldEntries.set(question.field, { question, answer });
  }

  const choiceFor = (field: string) => {
    const entry = fieldEntries.get(field);
    return entry && entry.answer.kind === "choice" ? { ...entry.answer, question: entry.question } : null;
  };
  const textFor = (field: string) => {
    const entry = fieldEntries.get(field);
    return entry && entry.answer.kind === "text" ? entry.answer.text : null;
  };
  const optionLabel = (question: Question | undefined, value: string) =>
    question?.options?.find((option) => option.value === value)?.label ?? capitalize(value.replace(/[-_]/g, " "));

  const entities = analysis.context;
  const featureIds = new Set(analysis.features.map((feature) => feature.id));
  const aiPowered = detectAiMention(input);
  const featureNames = analysis.features.map((feature) => feature.name);
  const textCtx: DomainTextContext = {
    input,
    features: analysis.features,
    entities,
    platform: analysis.platform,
    featureNames,
    aiPowered,
  };

  const findingFor = (id: DimensionId) => analysis.findings.find((finding) => finding.id === id);

  /* ------------------------------ Feature drafts ----------------------------- */

  const frDrafts: FrDraft[] = [];
  const nfrDrafts: NfrDraft[] = [];
  const metricDrafts: MetricDraft[] = [];
  const integrationDrafts: BriefIntegration[] = [];
  const techAnswerItems: BriefTechItem[] = [];
  const userDrafts: BriefUser[] = [];
  const assumptionDrafts: BriefAssumption[] = [];
  const complianceLabels: string[] = [];
  const parsedAnswerConstraints: ReturnType<typeof parseConstraints> = [];

  const frTitles = new Set<string>();
  const nfrTitles = new Set<string>();
  const metricKeys = new Set<string>();
  const integrationNames = new Set<string>();

  const addFr = (draft: FrDraft) => {
    const key = draft.title.toLowerCase();
    if (frTitles.has(key)) return;
    frTitles.add(key);
    frDrafts.push(draft);
  };
  const addNfr = (draft: NfrDraft) => {
    const key = draft.title.toLowerCase();
    if (nfrTitles.has(key)) return;
    nfrTitles.add(key);
    nfrDrafts.push(draft);
  };
  const addMetric = (draft: MetricDraft) => {
    const key = draft.metric.toLowerCase();
    if (metricKeys.has(key)) return;
    metricKeys.add(key);
    metricDrafts.push(draft);
  };
  const addIntegration = (draft: BriefIntegration) => {
    const key = draft.name.toLowerCase();
    if (integrationNames.has(key)) return;
    integrationNames.add(key);
    integrationDrafts.push(draft);
  };
  const addUser = (user: BriefUser) => {
    if (userDrafts.some((item) => item.name.toLowerCase() === user.name.toLowerCase())) return;
    userDrafts.push(user);
  };

  const featureContext = { input, entities };
  for (const signal of analysis.features) {
    const def = domain.features.find((feature) => feature.id === signal.id);
    if (!def) continue;
    const detail = typeof def.detail === "function" ? def.detail(featureContext) : def.detail;
    addFr({
      title: def.name,
      detail,
      priority: def.priority ?? "Must have",
      source: "input",
      trace: `Original request: “${truncate(signal.evidence.replace(/\s+/g, " ").trim(), 170)}”`,
      need: def.need,
    });
    if (def.metric) addMetric({ ...def.metric, source: "inferred" });
  }

  /* ----------------------------- Baseline NFR drafts ------------------------- */

  const baselineNfrIds = new Set<string>();
  for (const nfr of domain.nfrs) {
    baselineNfrIds.add(nfr.id);
    nfrDrafts.push({
      id: nfr.id,
      title: nfr.title,
      detail: nfr.detail,
      source: "assumed",
      trace: `Proposed baseline for ${withArticle(domain.label.toLowerCase())} project — confirm it applies.`,
    });
    nfrTitles.add(nfr.title.toLowerCase());
  }

  /* ------------------------------ Answer mapping ----------------------------- */

  const replacedNfrIds = new Set<string>();

  for (const [field, entry] of fieldEntries) {
    const { question, answer } = entry;
    const ignored = new Set(domain.answers.ignored?.[field] ?? []);

    if (answer.kind === "choice") {
      const values = answer.values.filter((value) => !ignored.has(value));
      const labels = values.map((value) => optionLabel(question, value));

      const featureMap = domain.answers.features?.[field];
      if (featureMap) {
        for (const value of values) {
          const draft = featureMap[value];
          if (!draft) continue;
          addFr({
            title: draft.title,
            detail: draft.detail,
            priority: draft.priority ?? "Must have",
            source: "answer",
            trace: `Clarification answer (${question.prompt}): ${optionLabel(question, value)}`,
            need: draft.need,
          });
          if (draft.metric) addMetric({ ...draft.metric, source: "answer" });
        }
        if (answer.other) {
          addFr({
            title: truncate(capitalize(answer.other), 70),
            detail: `Requested in your clarification answer: “${truncate(answer.other, 120)}”. Define the exact behaviour and acceptance criteria before estimating.`,
            priority: "Should have",
            source: "answer",
            trace: `Clarification answer (${question.prompt}): “${truncate(answer.other, 120)}”`,
          });
        }
      }

      const nfrMap = domain.answers.nfrs?.[field];
      if (nfrMap) {
        for (const value of values) {
          const draft = nfrMap[value];
          if (!draft) continue;
          for (const replaced of draft.replaces ?? []) replacedNfrIds.add(replaced);
          addNfr({
            title: draft.title,
            detail: draft.detail,
            source: "answer",
            trace: `Clarification answer (${question.prompt}): ${optionLabel(question, value)}`,
          });
        }
        if (answer.other) {
          addNfr({
            title: `Stated requirement: ${truncate(capitalize(answer.other), 60)}`,
            detail: ensureSentence(answer.other),
            source: "answer",
            trace: `Clarification answer (${question.prompt}): “${truncate(answer.other, 120)}”`,
          });
        }
      }

      const userMap = domain.answers.users?.[field];
      if (userMap) {
        for (const value of values) {
          const draft = userMap[value];
          if (!draft) continue;
          addUser({
            name: draft.name,
            description: draft.description,
            needs: draft.needs ?? [],
            source: "answer",
          });
        }
        if (answer.other) {
          addUser({
            name: capitalize(truncate(answer.other, 60)),
            description: "As described in your clarification answer.",
            needs: [],
            source: "answer",
          });
        }
      }

      const techMap = domain.answers.technology?.[field];
      if (techMap) {
        for (const value of values) {
          const draft = techMap[value];
          if (!draft) continue;
          techAnswerItems.push({ label: draft.label, value: draft.value, source: "answer" });
        }
        if (answer.other) {
          techAnswerItems.push({
            label: field === "devices" ? "Stated devices" : field === "access" ? "Access method" : "Additional hardware",
            value: ensureSentence(answer.other),
            source: "answer",
          });
        }
      }

      const integrationMap = domain.answers.integrations?.[field];
      if (integrationMap) {
        for (const value of values) {
          const draft = integrationMap[value];
          if (draft) {
            addIntegration({ name: draft.name, detail: draft.detail, source: "answer" });
          } else {
            addIntegration({
              name: optionLabel(question, value),
              detail: "Selected in your clarification answer. Confirm what data moves, in which direction, and how often.",
              source: "answer",
            });
          }
        }
        if (answer.other) {
          addIntegration({
            name: truncate(capitalize(answer.other), 60),
            detail: "Requested in your clarification answer. Confirm what data moves, in which direction, and how often.",
            source: "answer",
          });
        }
      } else if (field === "integrations") {
        for (const value of values) {
          addIntegration({
            name: optionLabel(question, value),
            detail:
              "Selected in your clarification answer. Confirm what data moves, in which direction, and how often.",
            source: "answer",
          });
        }
        if (answer.other) {
          addIntegration({
            name: truncate(capitalize(answer.other), 60),
            detail: "Requested in your clarification answer. Confirm what data moves, in which direction, and how often.",
            source: "answer",
          });
        }
      }

      const constraintMap = domain.answers.constraints?.[field];
      if (constraintMap) {
        for (const value of values) {
          const draft = constraintMap[value];
          if (draft) {
            parsedAnswerConstraints.push({
              kind: (Object.keys(CONSTRAINT_LABELS) as ConstraintKind[]).find(
                (kind) => CONSTRAINT_LABELS[kind] === draft.label,
              ) ?? "tech",
              label: draft.label,
              value: draft.value,
              source: "answer",
            });
          }
        }
      }

      if (field === "compliance") {
        const known = values.filter((value) => !ignored.has(value));
        const complianceNames = known
          .map((value) => optionLabel(question, value))
          .filter((label) => !/not sure/i.test(label));
        if (complianceNames.length > 0) complianceLabels.push(...complianceNames);
      }

      if (field === "access" && values.length > 1 && featureIds.has("roles-permissions") === false && domain.id === "home-automation") {
        const def = domain.features.find((feature) => feature.id === "roles-permissions");
        if (def) {
          const detail = typeof def.detail === "function" ? def.detail(featureContext) : def.detail;
          addFr({
            title: def.name,
            detail,
            priority: "Should have",
            source: "answer",
            trace: `Clarification answer (${question.prompt}): ${labels.join(", ")}`,
          });
        }
      }

      if (field === "hardware" && values.includes("wifi-relays")) {
        parsedAnswerConstraints.push({
          kind: "connectivity",
          label: "Connectivity",
          value: "Wi-Fi smart switches connected through the home network.",
          source: "answer",
        });
      }

      void labels;
    } else if (answer.kind === "text") {
      if (field === "constraints") {
        parsedAnswerConstraints.push(...parseConstraints(answer.text, "answer"));
      }
      if (field === "problem") {
        // handled below
      }
    }
  }

  // Remove baseline NFRs replaced by answered requirements.
  for (let index = nfrDrafts.length - 1; index >= 0; index -= 1) {
    const draft = nfrDrafts[index];
    if (draft.id && replacedNfrIds.has(draft.id) && draft.source === "assumed") {
      nfrDrafts.splice(index, 1);
    }
  }
  if (replacedNfrIds.size > 0) {
    // Rebuild the title set so removed titles can be re-added if needed.
    nfrTitles.clear();
    for (const draft of nfrDrafts) nfrTitles.add(draft.title.toLowerCase());
  }

  if (frDrafts.length === 0) {
    addFr({
      title: "Core workflow — to be defined",
      detail:
        "No concrete capability was described. Identify the single most important task a user must complete and write it here before estimating.",
      priority: "To define",
      source: "assumed",
      trace: "Placeholder created because no capability was found in the request or answers.",
    });
  }

  /* ---------------------------------- Platform ------------------------------- */

  const platformAnswer = choiceFor("platform");
  let platformLabel = analysis.platform.label;
  let platformSource: Attribution = analysis.platform.id !== "unknown" ? "input" : "assumed";
  let platformConstraint: string | null = null;

  if (platformAnswer) {
    const chosen = platformAnswer.values[0];
    const question = platformAnswer.question;
    if (chosen) {
      const label = optionLabel(question, chosen);
      platformLabel = label;
      platformSource = "answer";
      const detail = PLATFORM_DETAILS[chosen];
      platformConstraint = detail?.constraint ?? `Platform — ${ensurePeriod(label)}`;
    } else if (platformAnswer.other) {
      platformLabel = truncate(platformAnswer.other, 60);
      platformSource = "answer";
      platformConstraint = ensurePeriod(`Platform — ${platformAnswer.other.trim()}`);
    }
  }

  const platformFinding = findingFor("platform");
  if (platformSource === "input" && platformFinding && platformFinding.status === "missing") {
    platformSource = "assumed";
  }
  if (platformLabel === "Not specified") {
    platformLabel = "Responsive web application";
  }
  const platformValue =
    platformConstraint ??
    (platformSource === "input"
      ? (PLATFORM_DETAILS[analysis.platform.id]?.constraint ?? `Platform — ${ensurePeriod(platformLabel)}`)
      : platformSource === "assumed"
        ? "Not specified — a responsive web application is assumed."
        : `Platform — ${ensurePeriod(platformLabel)}`);

  /* ------------------------------ Target users ------------------------------- */

  const needPool = frDrafts
    .map((draft) => draft.need)
    .filter((need): need is string => Boolean(need));

  const fillNeeds = (user: BriefUser): BriefUser => {
    if (user.needs.length > 0) return user;
    if (needPool.length > 0) return { ...user, needs: needPool.slice(0, 3) };
    return { ...user, needs: domain.defaultAudience.needs.slice(0, 3) };
  };

  if (userDrafts.length === 0) {
    const audiences = detectAudiences(input);
    const specific = audiences.specific.slice(0, 2);
    if (specific.length > 0) {
      for (const item of specific) {
        const profile = domain.audienceProfiles[item.key];
        addUser(
          fillNeeds({
            name: profile?.name ?? item.label,
            description:
              profile?.description ?? "Named in your request as the people involved.",
            needs: profile?.needs ?? [],
            source: "input",
          }),
        );
      }
    } else if (audiences.generic.length > 0) {
      addUser(
        fillNeeds({
          name: "Users — to be confirmed",
          description: "Your request mentions users, but not which group they belong to.",
          needs: [],
          source: "inferred",
        }),
      );
    } else {
      addUser(
        fillNeeds({
          name: domain.defaultAudience.name,
          description: domain.defaultAudience.description,
          needs: domain.defaultAudience.needs.slice(0, 3),
          source: domain.id === "general" ? "unspecified" : "inferred",
        }),
      );
    }
  } else {
    for (const user of userDrafts) {
      if (user.needs.length === 0) {
        const inferredNeeds = domain.defaultAudience.needs.slice(0, 3);
        user.needs = needPool.length > 0 ? needPool.slice(0, 3) : inferredNeeds;
      }
    }
  }

  const targetUsers: BriefUser[] = userDrafts;

  /* ---------------------------------- Problem -------------------------------- */

  const problemAnswer = textFor("problem");
  const problemFinding = findingFor("problem");
  let problem: ProjectBrief["problem"];
  if (problemAnswer) {
    problem = { statement: ensureSentence(problemAnswer), source: "answer" };
  } else if (problemFinding && problemFinding.status === "found" && problemFinding.evidence[0]) {
    problem = {
      statement: `The request describes the current pain: ${quoteExcerpt(problemFinding.evidence[0])}`,
      source: "input",
    };
  } else if (domain.id !== "general") {
    problem = { statement: domain.problem(textCtx), source: "inferred" };
  } else {
    problem = {
      statement: "Not stated yet. Confirm the specific pain this project addresses before committing to scope.",
      source: "unspecified",
    };
  }

  /* ------------------------- Functional requirements ------------------------ */

  const inputFeatureCount = analysis.features.length;
  const answerFrCount = frDrafts.filter((draft) => draft.source === "answer").length;
  const functionalRequirements: BriefRequirement[] = frDrafts.map((draft, index) => ({
    id: numbered("FR", index),
    title: draft.title,
    detail: ensurePeriod(draft.detail),
    priority: draft.priority,
    source: draft.source,
    trace: draft.trace,
  }));

  /* ------------------------ Non-functional requirements --------------------- */

  const nonFunctionalRequirements: BriefNfr[] = nfrDrafts.map((draft, index) => ({
    id: numbered("NFR", index),
    title: draft.title,
    detail: ensurePeriod(draft.detail),
    source: draft.source,
    trace: draft.trace,
  }));

  /* --------------------- Technology and proposed platform ------------------- */

  const baseTechItems = domain.technology(textCtx);
  let technologyItems: BriefTechItem[] = baseTechItems;
  if (techAnswerItems.length > 0 && choiceFor("hardware")) {
    technologyItems = [
      ...baseTechItems.filter((item) => item.label !== "Controller or hub" && item.label !== "Tank sensing"),
      ...techAnswerItems,
    ];
  } else if (techAnswerItems.length > 0) {
    technologyItems = [...baseTechItems, ...techAnswerItems];
  }

  const platformTech = technologyItems.find((item) => item.label === "Platform");
  const confirmedTech = technologyItems.filter((item) => item.source === "input" || item.source === "answer");
  const assumedTech = technologyItems.filter((item) => item.source === "assumed" || item.source === "inferred");
  const techSummaryParts: string[] = [];
  techSummaryParts.push(
    platformTech
      ? ensurePeriod(platformTech.value)
      : `Platform — ${ensurePeriod(platformLabel)}`,
  );
  if (techAnswerItems.length > 0) {
    techSummaryParts.push(
      ensurePeriod(`Chosen in your answers: ${techAnswerItems.map((item) => lowerFirst(item.value)).join(" ")}`),
    );
  }
  if (assumedTech.length > 0) {
    techSummaryParts.push(
      `${assumedTech.length} technology ${assumedTech.length === 1 ? "item is" : "items are"} proposed as defaults and marked as assumptions until confirmed.`,
    );
  }
  const technology = {
    summary: techSummaryParts.join(" "),
    items: technologyItems,
  };

  /* ------------------------------ Integrations ------------------------------ */

  const inferredDependency = (name: string, detail: string) =>
    addIntegration({ name, detail, source: "inferred" });

  if (featureIds.has("mobile-control") && domain.id === "home-automation") {
    inferredDependency(
      "Mobile app distribution",
      "Android and iOS builds distributed through the Google Play Store and Apple App Store.",
    );
  }
  if (featureIds.has("alerts") && domain.id === "home-automation" && !choiceFor("alert-channels")) {
    inferredDependency("Push notification service", "A push notification provider for Android and iOS; the delivery channel still needs confirming.");
  }
  if (
    (featureIds.has("appliance-control") || featureIds.has("water-tank")) &&
    domain.id === "home-automation" &&
    !choiceFor("hardware")
  ) {
    inferredDependency(
      "Home hardware & sensors",
      "Controller or hub, relays or smart switches, and a water-level sensor; exact hardware and connectivity are not yet specified.",
    );
  }
  if (featureIds.has("payments") && !choiceFor("integrations")) {
    inferredDependency("Payment provider", "A hosted payment provider confirmed before build; card details stay with the provider.");
  }
  if ((featureIds.has("reminders") || featureIds.has("notifications")) && !choiceFor("integrations")) {
    inferredDependency("Notification delivery", "An email or SMS provider for confirmations and reminders.");
  }
  if ((featureIds.has("telemedicine") || featureIds.has("live-classes")) && !choiceFor("integrations")) {
    inferredDependency("Video conferencing service", "A third-party video service for live sessions, embedded or linked from the system.");
  }
  if ((featureIds.has("repositories") || featureIds.has("code-review")) && !choiceFor("integrations")) {
    inferredDependency("GitHub or GitLab", "Source control connection for repositories, commits, and pull requests.");
  }
  if ((featureIds.has("ci-cd") || featureIds.has("releases")) && !choiceFor("integrations")) {
    inferredDependency("CI/CD service", "Build and deployment status read from the team's existing CI service.");
  }

  /* --------------------------------- Constraints ----------------------------- */

  const constraintText = textFor("constraints") ?? "";
  const answerConstraints = [
    ...parsedAnswerConstraints,
    ...(constraintText ? parseConstraints(constraintText, "answer") : []),
  ];

  const merged = new Map<ConstraintKind, { value: string; source: "input" | "answer" }>();
  for (const item of analysis.constraints) merged.set(item.kind, { value: item.value, source: "input" });
  for (const item of answerConstraints) merged.set(item.kind, { value: item.value, source: "answer" });

  const hardwareChoice = choiceFor("hardware");
  if (hardwareChoice && techAnswerItems.length > 0 && !merged.has("hardware")) {
    merged.set("hardware", {
      value: techAnswerItems.map((item) => item.value).join(" "),
      source: "answer",
    });
  }

  const constraints: BriefConstraint[] = [
    { label: "Platform", value: ensureSentence(platformValue), source: platformSource },
  ];
  const usedKinds = new Set<ConstraintKind>();

  for (const slot of domain.constraints) {
    usedKinds.add(slot.kind);
    const found = merged.get(slot.kind);
    if (found) {
      constraints.push({
        label: slot.label,
        value: ensureSentence(found.value),
        source: found.source,
      });
      continue;
    }
    if (slot.kind === "compliance" && complianceLabels.length > 0) {
      constraints.push({
        label: slot.label,
        value: ensureSentence(complianceLabels.join(", ")),
        source: "answer",
      });
      continue;
    }
    constraints.push({ label: slot.label, value: slot.missing, source: "unspecified" });
  }

  for (const [kind, found] of merged) {
    if (usedKinds.has(kind)) continue;
    constraints.push({
      label: CONSTRAINT_LABELS[kind],
      value: ensureSentence(found.value),
      source: found.source,
    });
  }

  if (constraintText && answerConstraints.length === 0) {
    constraints.push({ label: "Stated constraint", value: ensureSentence(constraintText), source: "answer" });
  }

  /* ------------------------------ Expected outcomes -------------------------- */

  const outcomesAnswer = choiceFor("outcomes");
  const outcomeFinding = findingFor("outcomes");
  let expectedOutcomes: ProjectBrief["expectedOutcomes"];

  if (outcomesAnswer) {
    const definition = outcomesAnswer.values[0] ? OUTCOME_DEFINITIONS[outcomesAnswer.values[0]] : undefined;
    if (definition) {
      expectedOutcomes = {
        summary: outcomesAnswer.other
          ? `${definition.summary} Specifically: ${ensurePeriod(outcomesAnswer.other)}`
          : definition.summary,
        source: "answer",
      };
      for (const measure of definition.measures) addMetric({ metric: measure, detail: "Agreed in your clarification answer.", source: "answer" });
    } else if (outcomesAnswer.other) {
      expectedOutcomes = { summary: ensureSentence(outcomesAnswer.other), source: "answer" };
    } else {
      expectedOutcomes = {
        summary: "Success was not defined.",
        source: "unspecified",
      };
    }
  } else if (outcomeFinding && outcomeFinding.status === "found" && outcomeFinding.evidence[0]) {
    expectedOutcomes = {
      summary: `Your request states the goal: ${quoteExcerpt(outcomeFinding.evidence[0])}`,
      source: "input",
    };
  } else if (domain.id !== "general" || analysis.features.length > 0) {
    expectedOutcomes = { summary: domain.outcome(textCtx), source: "inferred" };
  } else {
    expectedOutcomes = {
      summary: "Not defined yet. Agree how the first release will be judged before build starts.",
      source: "unspecified",
    };
  }

  /* ------------------------------- Success metrics --------------------------- */

  if (outcomeFinding && outcomeFinding.status === "found" && outcomeFinding.evidence[0]) {
    addMetric({
      metric: "Stated success measure",
      detail: quoteExcerpt(outcomeFinding.evidence[0]),
      source: "input",
    });
  }
  for (const metric of domain.metrics) {
    if (metricKeys.has(metric.metric.toLowerCase())) continue;
    addMetric({ metric: metric.metric, detail: metric.detail, source: "inferred" });
  }

  const successMetrics: BriefMetric[] = metricDrafts.map((draft, index) => ({
    id: numbered("SM", index),
    metric: draft.metric,
    detail: ensurePeriod(draft.detail),
    source: draft.source,
  }));

  /* ------------------------ Assumptions & open questions --------------------- */

  const assumptions: BriefAssumption[] = [...assumptionDrafts];
  const openQuestions: string[] = [];
  const addOpenQuestion = (question: string) => {
    if (question.trim().length === 0) return;
    if (!openQuestions.includes(question)) openQuestions.push(question);
  };
  const addAssumption = (dimension: DimensionId, kind: BriefAssumption["kind"], statement: string) => {
    if (assumptions.some((item) => item.statement === statement)) return;
    assumptions.push({ dimension, kind, statement });
  };

  const domainQuestion = (dimension: DimensionId, fallback: string) =>
    domain.openQuestions[dimension]?.[0] ?? fallback;

  if (problem.source === "inferred") {
    addAssumption(
      "problem",
      "inferred",
      "The problem statement is inferred from the project domain — confirm it matches the actual pain.",
    );
    addOpenQuestion(domainQuestion("problem", DIMENSION_BY_ID.problem.openQuestion));
  } else if (problem.source === "unspecified") {
    addOpenQuestion(DIMENSION_BY_ID.problem.openQuestion);
  }

  const usersInferred = targetUsers.some((user) => user.source === "inferred" || user.source === "unspecified");
  if (usersInferred) {
    addAssumption(
      "users",
      "inferred",
      `Target users are inferred from the ${domain.label.toLowerCase()} context — confirm who will actually use it.`,
    );
    addOpenQuestion(domainQuestion("users", DIMENSION_BY_ID.users.openQuestion));
  }

  for (const draft of nfrDrafts) {
    if (draft.source === "assumed") {
      addAssumption(
        "nonFunctional",
        "assumption",
        `${draft.title}: ${ensurePeriod(draft.detail)} Confirm this baseline applies.`,
      );
    }
  }
  if (nfrDrafts.some((draft) => draft.source === "assumed")) {
    addOpenQuestion(domainQuestion("nonFunctional", DIMENSION_BY_ID.nonFunctional.openQuestion));
  }

  for (const item of technologyItems) {
    if (item.source === "assumed") {
      addAssumption("platform", "assumption", `${item.label} is a proposed default — confirm before build.`);
    }
    if (item.source === "inferred") {
      addAssumption("platform", "inferred", `${item.label}: ${ensurePeriod(item.value)}`);
    }
  }
  if (assumedTech.length > 0 || platformSource === "assumed") {
    addOpenQuestion(domainQuestion("platform", DIMENSION_BY_ID.platform.openQuestion));
  }

  const unspecifiedConstraints = constraints.filter(
    (constraint) => constraint.source === "unspecified" && constraint.label !== "Platform",
  );
  if (unspecifiedConstraints.length > 0) {
    addOpenQuestion(domainQuestion("constraints", DIMENSION_BY_ID.constraints.openQuestion));
  }

  for (const integration of integrationDrafts) {
    if (integration.source === "inferred") {
      addAssumption("integrations", "inferred", `Dependency inferred: ${integration.name} — ${ensurePeriod(integration.detail)}`);
    }
  }
  if (integrationDrafts.length === 0 || integrationDrafts.some((item) => item.source === "inferred")) {
    addOpenQuestion(domainQuestion("integrations", DIMENSION_BY_ID.integrations.openQuestion));
  }

  if (metricDrafts.some((draft) => draft.source === "inferred")) {
    addAssumption(
      "metrics",
      "inferred",
      `Success measures are proposed from the ${domain.label.toLowerCase()} domain and detected capabilities — confirm the targets and how they will be tracked.`,
    );
    addOpenQuestion(domainQuestion("metrics", DIMENSION_BY_ID.metrics.openQuestion));
  }

  if (expectedOutcomes.source === "inferred") {
    addAssumption(
      "outcomes",
      "inferred",
      "The expected outcome is inferred from your request — confirm it describes what success looks like.",
    );
    addOpenQuestion(domainQuestion("outcomes", DIMENSION_BY_ID.outcomes.openQuestion));
  } else if (expectedOutcomes.source === "unspecified") {
    addOpenQuestion(DIMENSION_BY_ID.outcomes.openQuestion);
  }

  for (const question of skippedQuestions) {
    addAssumption(
      question.dimension,
      "assumption",
      `You skipped “${question.prompt}” — the brief leaves this open rather than guessing.`,
    );
    addOpenQuestion(question.prompt);
  }

  const openQuestionsLimited = openQuestions.slice(0, LIMITS.maxOpenQuestions);

  /* ------------------------------- Completeness ------------------------------ */

  const rows: CompletenessRow[] = [];
  const countSource = (sources: Attribution[]): Attribution => {
    if (sources.includes("answer")) return "answer";
    if (sources.includes("input")) return "input";
    if (sources.includes("inferred")) return "inferred";
    if (sources.includes("assumed")) return "assumed";
    return "unspecified";
  };

  rows.push({
    id: "overview",
    label: DIMENSION_BY_ID.overview.label,
    status: findingFor("overview")?.status ?? "found",
    source: "input",
    note: `Domain detected as ${domain.label}; overview built from the request and confirmed answers.`,
  });

  {
    const source = problem.source;
    const status = source === "input" || source === "answer" ? "found" : source === "inferred" ? "partial" : "missing";
    rows.push({
      id: "problem",
      label: DIMENSION_BY_ID.problem.label,
      status,
      source,
      note:
        source === "answer"
          ? "Stated in your clarification answer."
          : source === "input"
            ? "Stated in your request."
            : source === "inferred"
              ? "Inferred from the project domain; needs confirmation."
              : "Not stated; needs clarification.",
    });
  }

  {
    const source = countSource(targetUsers.map((user) => user.source));
    const status = source === "input" || source === "answer" ? "found" : source === "inferred" ? "partial" : "missing";
    rows.push({
      id: "users",
      label: DIMENSION_BY_ID.users.label,
      status,
      source,
      note:
        source === "answer"
          ? `Based on your answers: ${targetUsers.map((user) => user.name).join(", ")}.`
          : source === "input"
            ? `Named in the request: ${targetUsers.map((user) => user.name).join(", ")}.`
            : source === "inferred"
              ? `Inferred as ${targetUsers.map((user) => user.name).join(", ")}; confirm.`
              : "No audience identified yet.",
    });
  }

  rows.push({
    id: "functional",
    label: DIMENSION_BY_ID.functional.label,
    status: functionalRequirements.length >= 3 ? "found" : functionalRequirements.length >= 1 ? "partial" : "missing",
    source: answerFrCount > 0 && inputFeatureCount === 0 ? "answer" : answerFrCount > 0 ? "answer" : inputFeatureCount > 0 ? "input" : "assumed",
    note: `${functionalRequirements.length} requirements: ${inputFeatureCount} from the request${
      answerFrCount > 0 ? `, ${answerFrCount} from your answers` : ""
    }.`,
  });

  {
    const answeredNfr = nfrDrafts.some((draft) => draft.source === "answer" || draft.source === "input");
    const assumedNfr = nfrDrafts.filter((draft) => draft.source === "assumed").length;
    rows.push({
      id: "nonFunctional",
      label: DIMENSION_BY_ID.nonFunctional.label,
      status: answeredNfr ? (assumedNfr > 0 ? "partial" : "found") : nfrDrafts.length > 0 ? "partial" : "missing",
      source: answeredNfr ? "answer" : nfrDrafts.length > 0 ? "assumed" : "unspecified",
      note:
        assumedNfr > 0
          ? `${assumedNfr} baseline ${assumedNfr === 1 ? "requirement is" : "requirements are"} assumed and need confirmation.`
          : "Confirmed by your answers.",
    });
  }

  {
    const techKinds = analysis.constraints.filter(
      (item) => item.kind === "tech" || item.kind === "hardware" || item.kind === "connectivity",
    );
    const platformConfirmed = platformSource === "input" || platformSource === "answer";
    const stackConfirmed = techKinds.length > 0 || techAnswerItems.length > 0 || choiceFor("devices") !== null || choiceFor("access") !== null;
    const status = platformConfirmed && stackConfirmed ? "found" : platformConfirmed || stackConfirmed ? "partial" : "missing";
    const source: Attribution =
      platformSource === "answer" || techAnswerItems.length > 0
        ? "answer"
        : platformSource === "input"
          ? "input"
          : assumedTech.length > 0
            ? "assumed"
            : "unspecified";
    rows.push({
      id: "platform",
      label: DIMENSION_BY_ID.platform.label,
      status,
      source,
      note:
        status === "found"
          ? "Platform and technology are specified."
          : platformConfirmed
            ? "Platform confirmed; " + (assumedTech.length > 0 ? "technology items are proposed defaults." : "technology needs confirming.")
            : "Platform and technology are proposed as assumptions.",
    });
  }

  {
    const specified = constraints.filter((item) => item.source === "input" || item.source === "answer");
    const source = countSource(specified.map((item) => item.source));
    const status = specified.length >= 3 ? "found" : specified.length >= 1 ? "partial" : "missing";
    rows.push({
      id: "constraints",
      label: DIMENSION_BY_ID.constraints.label,
      status,
      source,
      note:
        specified.length > 0
          ? `${specified.length} of ${constraints.length} constraints are specified; ${unspecifiedConstraints.length} still need confirming.`
          : `${unspecifiedConstraints.length} constraints are listed as not specified and appear as open questions.`,
    });
  }

  {
    const answered = choiceFor("integrations") || choiceFor("hardware") || choiceFor("alert-channels") || choiceFor("devices");
    const explicit = findingFor("integrations")?.status === "found";
    const inferred = integrationDrafts.some((item) => item.source === "inferred");
    const source: Attribution = answered ? "answer" : explicit ? "input" : inferred ? "inferred" : "unspecified";
    rows.push({
      id: "integrations",
      label: DIMENSION_BY_ID.integrations.label,
      status: answered || explicit ? "found" : inferred ? "partial" : "missing",
      source,
      note:
        integrationDrafts.length > 0
          ? `${integrationDrafts.length} ${integrationDrafts.length === 1 ? "dependency is" : "dependencies are"} listed${
              inferred ? " (some inferred — confirm them)" : ""
            }.`
          : "No integrations or dependencies identified.",
    });
  }

  {
    const answered = outcomesAnswer !== null;
    const hasInputMetric = findingFor("metrics")?.status === "found";
    const source: Attribution = answered ? "answer" : hasInputMetric ? "input" : metricDrafts.length > 0 ? "inferred" : "unspecified";
    const status = answered || hasInputMetric ? "found" : metricDrafts.length > 0 ? "partial" : "missing";
    rows.push({
      id: "metrics",
      label: DIMENSION_BY_ID.metrics.label,
      status,
      source,
      note:
        status === "found"
          ? "Success measures are stated or agreed in your answers."
          : metricDrafts.length > 0
            ? "Measures are proposed from the domain and detected capabilities; targets need confirming."
            : "No success measures proposed yet.",
    });
  }

  {
    const source = expectedOutcomes.source;
    const status = source === "input" || source === "answer" ? "found" : source === "inferred" ? "partial" : "missing";
    rows.push({
      id: "outcomes",
      label: DIMENSION_BY_ID.outcomes.label,
      status,
      source,
      note:
        source === "answer"
          ? "Agreed in your clarification answer."
          : source === "input"
            ? "Stated in your request."
            : source === "inferred"
              ? "Inferred from your request; confirm the expected change."
              : "Not defined; needs clarification.",
    });
  }

  const foundCount = rows.filter((row) => row.status === "found").length;
  const partialCount = rows.filter((row) => row.status === "partial").length;
  const missingCount = rows.filter((row) => row.status === "missing").length;
  const score = Math.round(
    rows.reduce((total, row) => total + (row.status === "found" ? 100 : row.status === "partial" ? 55 : 0), 0) /
      rows.length,
  );
  const completeness = {
    score,
    summary: `${foundCount} of ${rows.length} dimensions are fully specified, ${partialCount} are partially specified or inferred, and ${missingCount} ${
      missingCount === 1 ? "is" : "are"
    } missing. Confirm the inferred and assumed items before committing to scope.`,
    rows,
  };

  /* ----------------------------------- Title --------------------------------- */

  const title = domain.title(textCtx);

  /* ---------------------------------- Overview -------------------------------- */

  const confirmedUsers = targetUsers
    .filter((user) => user.source !== "assumed" && !/to be confirmed/i.test(user.name))
    .map((user) => lowerFirst(user.name));
  const featureTitles = functionalRequirements
    .filter((requirement) => requirement.source !== "assumed")
    .map((requirement) => lowerFirst(requirement.title));

  const overviewParts: string[] = [];
  let opening = `${title} is ${withArticle(domain.id === "general" ? "general" : domain.label.toLowerCase())} project`;
  if (confirmedUsers.length > 0) opening += ` for ${joinList(confirmedUsers)}`;
  if (featureTitles.length > 0) opening += `, covering ${joinList(featureTitles.slice(0, 4))}`;
  overviewParts.push(ensurePeriod(opening));

  if (expectedOutcomes.source !== "unspecified") {
    overviewParts.push(ensurePeriod(`Expected outcome: ${lowerFirst(expectedOutcomes.summary)}`));
  }

  overviewParts.push(
    "Requirements are traced to the original request or a clarification answer; anything inferred, assumed, or still open is labelled in the sections below.",
  );

  /* ------------------------------------ Meta --------------------------------- */

  const questionsAnswered = questions.filter((question) => {
    const answer = resolved.get(question.id);
    return Boolean(answer) && answer?.kind !== "skipped";
  }).length;

  return {
    version: 2,
    title,
    generatedAt: new Date().toISOString(),
    engine,
    domain: { id: domain.id, label: domain.label },
    overview: overviewParts.join(" "),
    originalRequest: input,
    problem,
    targetUsers,
    functionalRequirements,
    nonFunctionalRequirements,
    technology,
    constraints,
    integrations: integrationDrafts,
    expectedOutcomes,
    successMetrics,
    assumptions,
    openQuestions: openQuestionsLimited,
    completeness,
    meta: {
      inputExcerpt: truncate(input.replace(/\s+/g, " "), 280),
      specificity: analysis.specificity,
      questionsAsked: questions.length,
      questionsAnswered,
      featuresDetected: analysis.features.map((feature) => feature.name),
      reportVersion: REPORT_VERSION,
    },
  };
}



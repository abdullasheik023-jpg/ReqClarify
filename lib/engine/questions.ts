import {
  ACCOUNT_OPTIONS,
  AUDIENCE_OPTIONS,
  INTEGRATION_OPTIONS,
  INTEGRATION_REQUIREMENTS,
  OUTCOMES_OPTIONS,
  PLATFORM_OPTIONS,
  QUALITY_OPTIONS,
  SCOPE_OPTIONS,
  featureQuestionOptions,
} from "./catalog";
import { DIMENSION_BY_ID } from "./dimensions";
import { LIMITS } from "./limits";
import type { Analysis, DimensionFinding, Question } from "./schemas";

function questionFor(finding: DimensionFinding, analysis: Analysis): Question {
  switch (finding.id) {
    case "platform":
      return {
        id: "q-platform",
        dimension: "platform",
        kind: "single",
        prompt: "What kind of product are we scoping?",
        help: "This sets the baseline for requirements and the quality bar.",
        
        options: PLATFORM_OPTIONS,
        allowOther: true,
        otherLabel: "Something else",
      };

    case "audience":
      return {
        id: "q-audience",
        dimension: "audience",
        kind: "single",
        prompt:
          finding.status === "partial"
            ? "Your input mentions users in general terms. Who are they, specifically?"
            : "Who is the main group of people this is for?",
        help: "Pick the closest group. Choose 'Something else' to describe them in your own words.",
        
        options: AUDIENCE_OPTIONS,
        allowOther: true,
        otherLabel: "A different group",
      };

    case "problem":
      return {
        id: "q-problem",
        dimension: "problem",
        kind: "text",
        prompt: "What is the pain today, and what happens if nothing changes?",
        help: "One or two sentences about how people cope now and where it breaks down.",
        
        placeholder:
          "e.g. Clients call to book appointments, the phone goes unanswered during treatments, and double-bookings happen most weeks.",
        maxLength: LIMITS.questionTextMax,
      };

    case "features": {
      const detected = analysis.features.map((feature) => feature.name.toLowerCase());
      let prompt = "Which capabilities belong in the first version?";
      if (detected.length === 1) {
        prompt = `You mentioned ${detected[0]}. Which other capabilities belong in the first version?`;
      } else if (detected.length > 1) {
        prompt = "Which additional capabilities belong in the first version?";
      }
      return {
        id: "q-features",
        dimension: "features",
        kind: "multi",
        prompt,
        help: "Select all that apply. Leave blank if you are not sure yet.",
        
        options: featureQuestionOptions(analysis.features.map((feature) => feature.id)),
        allowOther: true,
        otherLabel: "Another capability",
      };
    }

    case "accounts":
      return {
        id: "q-accounts",
        dimension: "accounts",
        kind: "single",
        prompt: "Who needs to sign in?",
        help: "'No accounts needed' is a valid answer — it keeps the first release smaller.",
        
        options: ACCOUNT_OPTIONS,
        allowOther: true,
        otherLabel: "Someone else — describe",
      };

    case "integrations": {
      const covered = new Set(analysis.features.map((feature) => feature.id));
      const options = INTEGRATION_OPTIONS.filter((option) => {
        const requirement = INTEGRATION_REQUIREMENTS[option.value];
        return !(requirement?.featureId && covered.has(requirement.featureId));
      });
      return {
        id: "q-integrations",
        dimension: "integrations",
        kind: "multi",
        prompt: "Does the first version need to connect to anything?",
        help: "Select all that apply, or choose 'None — standalone'.",
        
        options,
        allowOther: true,
        otherLabel: "Something else",
      };
    }

    case "quality":
      return {
        id: "q-quality",
        dimension: "quality",
        kind: "multi",
        prompt: "Which quality attributes matter most for launch?",
        help: "Select any that apply. Leave blank to accept the baseline standards.",
        
        options: QUALITY_OPTIONS,
      };

    case "outcomes":
      return {
        id: "q-outcomes",
        dimension: "outcomes",
        kind: "single",
        prompt: "How will you know the first release worked?",
        help: "Choose the outcome that matters most. Use 'Something else' to give a concrete target.",
        
        options: OUTCOMES_OPTIONS,
        allowOther: true,
        otherLabel: "A different outcome or target",
      };

    case "constraints":
      return {
        id: "q-constraints",
        dimension: "constraints",
        kind: "text",
        prompt: "What constraints should the brief respect?",
        help: "Deadline, budget, team size, existing technology, or compliance. One line is enough.",
        
        placeholder: "e.g. Launch before April, budget around $8k, must run on our existing WordPress site",
        maxLength: LIMITS.otherMax + 20,
      };

    case "scope":
      return {
        id: "q-scope",
        dimension: "scope",
        kind: "single",
        prompt: "How much should the first release cover?",
        help: "This sets the priority of every requirement in the brief.",
        
        options: SCOPE_OPTIONS,
      };
  }
}

/**
 * Picks the gaps that matter most, then orders them as a natural conversation.
 * Question generation is deterministic: the same input always yields the same questions.
 */
export function buildQuestions(analysis: Analysis): Question[] {
  const gaps = analysis.findings.filter((finding) => finding.status !== "found");
  const ranked = [...gaps].sort(
    (a, b) => DIMENSION_BY_ID[b.id].importance - DIMENSION_BY_ID[a.id].importance,
  );
  let selected = ranked.slice(0, LIMITS.maxQuestions);

  if (selected.length === 0) {
    const scope = analysis.findings.find((finding) => finding.id === "scope");
    if (scope) selected = [scope];
  }

  selected.sort((a, b) => DIMENSION_BY_ID[a.id].order - DIMENSION_BY_ID[b.id].order);
  return selected.map((finding) => questionFor(finding, analysis));
}

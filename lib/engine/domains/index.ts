import { excerptAt } from "../text";
import type { Answers, DomainCandidate, DomainId, DomainInfo } from "../schemas";
import { agricultureDomain } from "./agriculture";
import { ecommerceDomain } from "./ecommerce";
import { educationDomain } from "./education";
import { financeDomain } from "./finance";
import { foodDeliveryDomain } from "./food-delivery";
import { generalDomain } from "./general";
import { healthcareDomain } from "./healthcare";
import { homeAutomationDomain } from "./home-automation";
import { recruitmentDomain } from "./recruitment";
import { socialDomain } from "./social";
import { softwareDomain } from "./software";
import type { DomainDefinition } from "./types";

const SCORED_DOMAINS: DomainDefinition[] = [
  homeAutomationDomain,
  healthcareDomain,
  ecommerceDomain,
  educationDomain,
  softwareDomain,
  foodDeliveryDomain,
  agricultureDomain,
  financeDomain,
  recruitmentDomain,
  socialDomain,
];

export const DOMAINS: DomainDefinition[] = [...SCORED_DOMAINS, generalDomain];

export const DOMAIN_BY_ID: Record<DomainId, DomainDefinition> = Object.fromEntries(
  DOMAINS.map((domain) => [domain.id, domain]),
) as Record<DomainId, DomainDefinition>;

/** Field written by the domain discovery question (see lib/engine/questions.ts). */
export const DOMAIN_QUESTION_ID = "q-domain";

/** Below this score a request is treated as a general project. */
const MIN_DOMAIN_SCORE = 3.5;
/** At or above this score a single domain matched enough to confirm with the user. */
const WEAK_DOMAIN_SCORE = 2;
/** At or above this score the domain is settled even when a second domain also scored. */
const STRONG_DOMAIN_SCORE = 10;
/** Two domains within this margin are a tie the user should resolve. */
const AMBIGUOUS_MARGIN = 2;
const MAX_CANDIDATES = 3;

export interface ScoredDomain {
  domain: DomainDefinition;
  score: number;
  evidence: string[];
  matched: string[];
}

export interface DomainDetection {
  domain: DomainDefinition;
  info: DomainInfo;
}

/** Scores every domain against the input and returns the ones that matched, best first. */
export function scoreDomains(input: string): ScoredDomain[] {
  const results: ScoredDomain[] = [];

  for (const domain of SCORED_DOMAINS) {
    let score = 0;
    const evidence: string[] = [];
    const matched: string[] = [];

    for (const signal of domain.signals) {
      const match = signal.pattern.exec(input);
      if (!match) continue;
      score += signal.weight;
      if (!matched.includes(signal.label)) matched.push(signal.label);
      const excerpt = excerptAt(input, match.index, 120);
      if (excerpt && !evidence.includes(excerpt)) evidence.push(excerpt);
    }

    if (score > 0) results.push({ domain, score, evidence, matched });
  }

  return results.sort((a, b) => b.score - a.score || a.domain.id.localeCompare(b.domain.id));
}

function toCandidate(scored: ScoredDomain): DomainCandidate {
  return { id: scored.domain.id, label: scored.domain.label, hint: scored.domain.summary };
}

function generalInfo(overrides: Partial<DomainInfo> = {}): DomainInfo {
  return {
    id: "general",
    label: generalDomain.label,
    confidence: 0.4,
    evidence: [],
    matchedSignals: [],
    ...overrides,
  };
}

/**
 * Detects the project domain for a request.
 *
 * - A `hint` (the user's answer to the domain discovery question) always wins.
 * - Scores below the threshold become a general project. When a couple of
 *   domains scored weakly, the result is flagged ambiguous with candidates so
 *   the workspace can ask the user which one fits instead of guessing.
 * - A clear leader is settled; a close call between two weak leaders is flagged
 *   ambiguous as well.
 */
export function detectDomain(input: string, options: { hint?: DomainId } = {}): DomainDetection {
  if (options.hint) {
    const domain = DOMAIN_BY_ID[options.hint] ?? generalDomain;
    return {
      domain,
      info: {
        id: domain.id,
        label: domain.label,
        confidence: domain.id === "general" ? 0.6 : 0.9,
        evidence: domain.id === "general" ? [] : [excerptAt(input, 0, 120)].filter(Boolean),
        matchedSignals: [],
        ambiguous: false,
      },
    };
  }

  const scored = scoreDomains(input);
  const top = scored[0];

  if (!top || top.score < WEAK_DOMAIN_SCORE) {
    const candidates = scored.slice(0, MAX_CANDIDATES).map(toCandidate);
    if (candidates.length >= 2) {
      return {
        domain: generalDomain,
        info: generalInfo({ confidence: 0.35, ambiguous: true, candidates }),
      };
    }
    return { domain: generalDomain, info: generalInfo() };
  }

  const candidates = scored.slice(0, MAX_CANDIDATES).map(toCandidate);
  const runnerUp = scored[1];

  // A weak match is worth confirming with the user instead of guessing.
  if (top.score < MIN_DOMAIN_SCORE) {
    return {
      domain: top.domain,
      info: {
        id: top.domain.id,
        label: top.domain.label,
        confidence: 0.45,
        evidence: top.evidence.slice(0, 3),
        matchedSignals: top.matched,
        ambiguous: true,
        candidates,
      },
    };
  }

  // A close call between two plausible domains is also settled by the user.
  if (runnerUp && top.score < STRONG_DOMAIN_SCORE && top.score - runnerUp.score < AMBIGUOUS_MARGIN) {
    return {
      domain: top.domain,
      info: {
        id: top.domain.id,
        label: top.domain.label,
        confidence: 0.5,
        evidence: top.evidence.slice(0, 3),
        matchedSignals: top.matched,
        ambiguous: true,
        candidates,
      },
    };
  }

  const margin = runnerUp ? top.score - runnerUp.score : top.score;
  const confidence = Math.min(0.97, 0.55 + top.score / 30 + Math.min(margin, 5) / 40);

  return {
    domain: top.domain,
    info: {
      id: top.domain.id,
      label: top.domain.label,
      confidence: Number(confidence.toFixed(2)),
      evidence: top.evidence.slice(0, 3),
      matchedSignals: top.matched,
      ambiguous: false,
    },
  };
}

/**
 * Reads the user's domain choice from the answers.
 * Returns the picked domain, "general" when they explicitly said none fits, or
 * null when the question was skipped or never asked.
 */
export function domainHintFromAnswers(input: string, answers: Answers): DomainId | null {
  const answer = answers[DOMAIN_QUESTION_ID];
  if (!answer || answer.kind !== "choice") return null;

  for (const value of answer.values) {
    const domain = DOMAIN_BY_ID[value as DomainId];
    if (!domain) continue;
    if (domain.id !== "general" && domain.signals.length === 0) continue;
    return domain.id;
  }

  const other = answer.other?.trim();
  if (other && other.length >= 3) {
    const detection = detectDomain(`${input} ${other}`);
    if (detection.domain.id !== "general" && !detection.info.ambiguous) return detection.domain.id;
  }

  return null;
}

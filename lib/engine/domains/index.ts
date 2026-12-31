import { excerptAt } from "../text";
import type { DomainInfo, DomainId } from "../schemas";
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

const MIN_DOMAIN_SCORE = 3.5;

export function detectDomain(input: string): { domain: DomainDefinition; info: DomainInfo } {
  let best: { domain: DomainDefinition; score: number; evidence: string[]; matched: string[] } | null = null;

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
    if (score > 0 && (!best || score > best.score)) {
      best = { domain, score, evidence, matched };
    }
  }

  if (!best || best.score < MIN_DOMAIN_SCORE) {
    return {
      domain: generalDomain,
      info: {
        id: "general",
        label: generalDomain.label,
        confidence: 0.4,
        evidence: [],
        matchedSignals: [],
      },
    };
  }

  const confidence = Math.min(0.97, 0.55 + best.score / 30);
  return {
    domain: best.domain,
    info: {
      id: best.domain.id,
      label: best.domain.label,
      confidence: Number(confidence.toFixed(2)),
      evidence: best.evidence.slice(0, 3),
      matchedSignals: best.matched,
    },
  };
}

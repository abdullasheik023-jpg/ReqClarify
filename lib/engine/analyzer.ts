import {
  AUDIENCE_TERMS,
  FEATURE_BY_ID,
  FEATURES,
  PLATFORM_BY_ID,
  UNKNOWN_PLATFORM,
} from "./catalog";
import { DIMENSIONS } from "./dimensions";
import type {
  Analysis,
  ConstraintKind,
  ConstraintSignal,
  DimensionFinding,
  FeatureSignal,
  PlatformType,
  Specificity,
} from "./schemas";
import {
  countWords,
  excerptAt,
  excerptAround,
  findFirst,
  normalizeInput,
  splitSentences,
  type TextMatch,
} from "./text";

/* -------------------------------------------------------------------------- */
/* Platform                                                                    */
/* -------------------------------------------------------------------------- */

export interface PlatformDetection {
  platform: PlatformType;
  evidence: string | null;
  confidence: number;
  hint: "device" | "generic" | null;
}

const MOBILE_PATTERNS = [
  /\b(ios|android|mobile apps?|mobile applications?|smartphone apps?|iphone apps?|app store|play store|react native|flutter)\b/i,
];
const API_PATTERNS = [/\b(api|webhook|etl|middleware|data pipeline)\b/i];
const INTERNAL_PATTERNS = [
  /\binternal (tool|app|application|system|portal|dashboard|platform)\b/i,
  /\b(tool|app|application|system|portal|dashboard|platform) for (the |our |my )?(?:\d+ )?(staff|team|employees|warehouse|operations|crew|agents|workers|volunteers|managers)\b/i,
  /\b(back[- ]?office|admin tool|ops tool|staff portal|employee portal)\b/i,
];
const AUTOMATION_PATTERNS = [/\b(automate|automation|bot|script|scheduled job|scheduled task)\b/i];
const WEBSITE_PATTERNS = [/\b(landing page|website|web site|brochure site|portfolio site|company site|marketing site)\b/i];
const WEB_APP_PATTERNS = [
  /\b(web app|web application|booking system|ordering system|management system|online store|store|shop|platform|portal|system|tool|dashboard|app|application|saas|software)\b/i,
];
const GENERIC_WEB_TERMS = /^(app|application|software|platform|tool|system|portal|dashboard|saas)$/i;
const UI_WORDS = /\b(app|application|website|portal|dashboard|screen|interface|platform|store|shop)\b/i;
const DEVICE_HINT_PATTERNS = [/\b(phones?|smartphones?|tablets?|mobile devices?|on mobile|mobile[- ]friendly|on the go)\b/i];

export function detectPlatform(input: string): PlatformDetection {
  const mobile = findFirst(MOBILE_PATTERNS, input);
  if (mobile) {
    return { platform: PLATFORM_BY_ID["mobile-app"], evidence: excerptAt(input, mobile.index), confidence: 0.85, hint: null };
  }

  const ui = findFirst([UI_WORDS], input);
  const api = findFirst(API_PATTERNS, input);
  if (api && !ui) {
    return { platform: PLATFORM_BY_ID.api, evidence: excerptAt(input, api.index), confidence: 0.8, hint: null };
  }

  const internal = findFirst(INTERNAL_PATTERNS, input);
  if (internal) {
    return { platform: PLATFORM_BY_ID["internal-tool"], evidence: excerptAt(input, internal.index), confidence: 0.82, hint: null };
  }

  const automation = findFirst(AUTOMATION_PATTERNS, input);
  if (automation && !ui) {
    return { platform: PLATFORM_BY_ID.automation, evidence: excerptAt(input, automation.index), confidence: 0.78, hint: null };
  }

  const website = findFirst(WEBSITE_PATTERNS, input);
  if (website) {
    const transactional = /\b(booking|book|order|orders|login|log in|sign in|account|accounts|database|dashboard|portal|cart|checkout|payment|pay)\b/i.test(input);
    if (!transactional) {
      return { platform: PLATFORM_BY_ID.website, evidence: excerptAt(input, website.index), confidence: 0.78, hint: null };
    }
    return { platform: PLATFORM_BY_ID["web-app"], evidence: excerptAt(input, website.index), confidence: 0.6, hint: null };
  }

  const webApp = findFirst(WEB_APP_PATTERNS, input);
  if (webApp) {
    const generic = GENERIC_WEB_TERMS.test(webApp.term.trim());
    return {
      platform: PLATFORM_BY_ID["web-app"],
      evidence: excerptAt(input, webApp.index),
      confidence: generic ? 0.5 : 0.78,
      hint: generic ? "generic" : null,
    };
  }

  const device = findFirst(DEVICE_HINT_PATTERNS, input);
  if (device) {
    return { platform: PLATFORM_BY_ID["web-app"], evidence: excerptAt(input, device.index), confidence: 0.45, hint: "device" };
  }

  return { platform: UNKNOWN_PLATFORM, evidence: null, confidence: 0, hint: null };
}

/* -------------------------------------------------------------------------- */
/* Audience                                                                    */
/* -------------------------------------------------------------------------- */

export interface AudienceDetection {
  specific: { key: string; label: string; evidence: string }[];
  generic: { key: string; label: string; evidence: string }[];
}

export function detectAudiences(input: string): AudienceDetection {
  const specific: AudienceDetection["specific"] = [];
  const generic: AudienceDetection["generic"] = [];
  for (const term of AUDIENCE_TERMS) {
    const match = findFirst([term.pattern], input);
    if (!match) continue;
    const entry = { key: term.key, label: term.label, evidence: excerptAt(input, match.index) };
    if (term.generic) generic.push(entry);
    else specific.push(entry);
  }
  return { specific, generic };
}

/* -------------------------------------------------------------------------- */
/* Features                                                                    */
/* -------------------------------------------------------------------------- */

export function detectFeatures(input: string): FeatureSignal[] {
  const found: FeatureSignal[] = [];
  for (const feature of FEATURES) {
    const match = findFirst(feature.patterns, input);
    if (!match) continue;
    found.push({
      id: feature.id,
      name: feature.name,
      evidence: excerptAround(input, match.index, match.term.length),
      position: match.index,
    });
  }
  return found.sort((a, b) => a.position - b.position);
}

/* -------------------------------------------------------------------------- */
/* Constraints                                                                 */
/* -------------------------------------------------------------------------- */

const CONSTRAINT_LABELS: Record<ConstraintKind, string> = {
  timeline: "Timeline",
  budget: "Budget",
  team: "Team & capacity",
  tech: "Technology",
  compliance: "Compliance",
};

const TIMELINE_PATTERNS = [
  /\b(?:within|in|over the next|for)\s+(\d{1,2})\s*(days?|weeks?|months?)\b/i,
  /\b(\d{1,2})\s*(day|week|month)s?\b/i,
  /\b(?:by|before|until|for)\s+(january|february|march|april|may|june|july|august|september|october|november|december|easter|christmas|summer|spring|autumn|winter|mother'?s day|father'?s day|end of (?:the )?(?:month|quarter|year))\b/i,
  /\b(next quarter|end of (?:the )?(?:month|quarter|year)|q[1-4])\b/i,
  /\b(asap|as soon as possible|urgent(ly)?)\b/i,
];
const MONEY = String.raw`(?:[$£€]\s?\d[\d,.]*\s?[kKmM]?|\d[\d,.]*\s?[kKmM]?\s?(?:usd|eur|gbp|inr|aed|cad|aud|dollars?|pounds?|euros?))`;
const MONEY_QUALIFIER = String.raw`(?:(?:under|below|less than|up to|max(?:imum)?|around|about|roughly)\s+)?`;
const BUDGET_PATTERNS = [
  new RegExp(String.raw`\bbudget\b\s*(?:is|of|:)?\s*${MONEY_QUALIFIER}${MONEY}`, "i"),
  new RegExp(String.raw`\b(?:spend|cost)\s*(?:is|of|:)?\s*${MONEY_QUALIFIER}${MONEY}`, "i"),
  new RegExp(String.raw`\b(?:(?:under|below|less than|up to|max(?:imum)?|around|about|roughly)\s+)${MONEY}\b`, "i"),
  new RegExp(String.raw`${MONEY}`, "i"),
  /\b(no|zero|tiny|very small|small|tight|limited|low|shoestring)\s+budget\b/i,
  /\b(bootstrapped|low[- ]cost|cheap|minimal cost|not much money|self[- ]funded)\b/i,
];
const TEAM_PATTERNS = [
  /\b(solo|just me|on my own|one[- ]person|only one (person|developer)|no technical (team|staff|person))\b/i,
  /\b(small team|(?:dev|development|build|engineering) team of \d+|team of \d+ (?:developers?|devs?|engineers?|designers?)|two (developers?|devs?|engineers?)|no in[- ]house (dev|developer|technical)\w*|in[- ]house (team|developer|developers))\b/i,
  /\b(freelancer|freelance|agency|contractor)\b/i,
];
const TECH_NAMES: { label: string; pattern: RegExp }[] = [
  { label: "Next.js", pattern: /\bnext\.?js\b/i },
  { label: "React", pattern: /\breact\b/i },
  { label: "Node.js", pattern: /\bnode(?:\.?js)?\b/i },
  { label: "Python", pattern: /\bpython\b/i },
  { label: "Django", pattern: /\bdjango\b/i },
  { label: "Flask", pattern: /\bflask\b/i },
  { label: "WordPress", pattern: /\bwordpress\b/i },
  { label: "Shopify", pattern: /\bshopify\b/i },
  { label: "Wix", pattern: /\bwix\b/i },
  { label: "Squarespace", pattern: /\bsquarespace\b/i },
  { label: "Webflow", pattern: /\bwebflow\b/i },
  { label: "Firebase", pattern: /\bfirebase\b/i },
  { label: "Supabase", pattern: /\bsupabase\b/i },
  { label: "AWS", pattern: /\baws\b/i },
  { label: "Azure", pattern: /\bazure\b/i },
  { label: "Google Cloud", pattern: /\bgoogle cloud\b/i },
  { label: "PHP", pattern: /\bphp\b/i },
  { label: "Laravel", pattern: /\blaravel\b/i },
  { label: "Ruby on Rails", pattern: /\bruby(?: on rails)?\b|\brails\b/i },
  { label: "Java", pattern: /\bjava\b/i },
  { label: "Vue", pattern: /\bvue\b/i },
  { label: "Angular", pattern: /\bangular\b/i },
  { label: "Svelte", pattern: /\bsvelte\b/i },
  { label: "TypeScript", pattern: /\btypescript\b/i },
  { label: "PostgreSQL", pattern: /\bpostgres(?:ql)?\b/i },
  { label: "MySQL", pattern: /\bmysql\b/i },
  { label: "MongoDB", pattern: /\bmongodb\b/i },
  { label: "Salesforce", pattern: /\bsalesforce\b/i },
  { label: "HubSpot", pattern: /\bhubspot\b/i },
  { label: "Excel", pattern: /\bexcel\b/i },
  { label: "Google Sheets", pattern: /\bgoogle sheets?\b/i },
  { label: "Airtable", pattern: /\bairtable\b/i },
  { label: "Notion", pattern: /\bnotion\b/i },
  { label: "Zapier", pattern: /\bzapier\b/i },
  { label: "QuickBooks", pattern: /\bquickbooks\b/i },
  { label: "Xero", pattern: /\bxero\b/i },
];
const TECH_PHRASES = [/\b(must (?:use|run on|work with|fit)|already (?:use|using|have)|built with|we use|existing (?:website|system|platform|stack|software))\b/i];
const COMPLIANCE_PATTERNS = [
  /\b(gdpr|hipaa|pci(?:[- ]dss)?|sox|ferpa|ccpa|wcag|ada compliance|data protection|privacy law|regulat(?:ed|ion|ory)|compliance|audit(?:ed|ing)?)\b/i,
];

function titleCaseKnownWords(value: string): string {
  const months = /\b(january|february|march|april|may|june|july|august|september|october|november|december|mother'?s day|father'?s day)\b/gi;
  const cleaned = value.replace(/^(within|in|over the next|for|by|before|until)\s+/i, "").trim();
  if (!cleaned) return value.trim();
  return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`.replace(months, (m) => m.charAt(0).toUpperCase() + m.slice(1));
}

function constraintValue(kind: ConstraintKind, text: string, match: TextMatch): string | null {
  switch (kind) {
    case "timeline":
      return titleCaseKnownWords(match.term);
    case "budget": {
      const cleaned = match.term.replace(/^(?:budget|spend|cost)\b\s*(?:is|of|:)?\s*/i, "").trim();
      return cleaned ? `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}` : match.term.trim();
    }
    case "team":
      return `${match.term.charAt(0).toUpperCase()}${match.term.slice(1)}`;
    case "tech": {
      const names: string[] = [];
      for (const tech of TECH_NAMES) {
        if (findFirst([tech.pattern], text) && !names.includes(tech.label)) names.push(tech.label);
      }
      if (names.length > 0) return names.slice(0, 4).join(", ");
      return excerptAt(text, match.index, 80);
    }
    case "compliance": {
      const upper = match.term.toUpperCase();
      const known = ["GDPR", "HIPAA", "PCI", "PCI-DSS", "SOX", "FERPA", "CCPA", "WCAG", "ADA"];
      const cleaned = known.find((item) => upper.includes(item));
      return cleaned ?? `${match.term.charAt(0).toUpperCase()}${match.term.slice(1)}`;
    }
  }
}

export function parseConstraints(text: string, source: "input" | "answer"): ConstraintSignal[] {
  const results: ConstraintSignal[] = [];
  const groups: { kind: ConstraintKind; patterns: RegExp[] }[] = [
    { kind: "timeline", patterns: TIMELINE_PATTERNS },
    { kind: "budget", patterns: BUDGET_PATTERNS },
    { kind: "team", patterns: TEAM_PATTERNS },
    { kind: "tech", patterns: [...TECH_NAMES.map((tech) => tech.pattern), ...TECH_PHRASES] },
    { kind: "compliance", patterns: COMPLIANCE_PATTERNS },
  ];

  for (const group of groups) {
    const match = findFirst(group.patterns, text);
    if (!match) continue;
    const value = constraintValue(group.kind, text, match);
    if (!value) continue;
    results.push({ kind: group.kind, label: CONSTRAINT_LABELS[group.kind], value, source });
  }
  return results;
}

/* -------------------------------------------------------------------------- */
/* Other dimension rules                                                       */
/* -------------------------------------------------------------------------- */

const PROBLEM_PATTERNS = [
  /\b(problem|pain point|struggl(e|es|ing)|currently|right now|today we|manually|manual(ly)? (process|work|data entry)|waste|wasting|too slow|slow|hard to|difficult|can'?t|cannot|don'?t have|no way to|lose track|losing track|error[- ]prone|errors?|bottleneck|frustrat\w*|inefficient|overwhelm\w*|too many|hate|takes (too )?(long|hours|days)|keep(s)? calling|keeps calling|spreadsheet|outdated|messy|duplicate|no visibility|not reliable|unreliable)\b/i,
];

const ACCOUNT_PATTERNS = [
  /\b(log ?in|logged in|sign ?in|sign ?up|signup|register|registration|password|authentication|two[- ]factor|sso|permissions?|roles?|user accounts?|customer accounts?|my account|admin panel|administrator)\b/i,
];

const INTEGRATION_STRONG_PATTERNS = [
  /\b(integrat\w*|connect(s|ed|ing)? to|sync(s|ed|ing)? with|api|webhooks?|third[- ]party|existing (?:system|software|database|platform|tool)|legacy|erp|crm|accounting software|quickbooks|xero|salesforce|hubspot|mailchimp|zapier|airtable|payment provider|stripe|paypal)\b/i,
];
const INTEGRATION_SOFT_PATTERNS = [
  /\b(google (?:calendar|sheets|maps|analytics)|outlook|excel|spreadsheets?|csv|shopify|notion|woocommerce)\b/i,
];

const QUALITY_PATTERNS: { label: string; pattern: RegExp }[] = [
  { label: "speed", pattern: /\b(fast|speed|speedy|load(ing)? time|performance|responsive|mobile[- ]friendly|works on (phones|mobile|tablets))\b/i },
  { label: "scale", pattern: /\b(scal(e|es|able|ability)|thousands? of (users|customers|orders|records)|hundreds? of (users|customers|orders)|concurrent|growing)\b/i },
  { label: "real-time", pattern: /\b(real[- ]?time|instant(ly)?|live updates?)\b/i },
  { label: "security", pattern: /\b(secure|security|encrypt\w*|privacy|gdpr|hipaa|pci|two[- ]factor|2fa)\b/i },
  { label: "accessibility", pattern: /\b(accessib\w*|wcag|screen[- ]?reader|keyboard navigation)\b/i },
  { label: "offline", pattern: /\b(offline|poor connection|unreliable network|low bandwidth)\b/i },
  { label: "availability", pattern: /\b(uptime|reliab\w*|24\/7|always available|high availability|backups?)\b/i },
];

const OUTCOMES_PATTERNS = [
  /\b(so that|in order to|goal|aim|objective|increase|grow|reduce|cut|lower|boost|improve|double|triple|more (bookings|sales|orders|leads|signups|customers)|fewer|save (time|money|hours)|success|kpi|measure|target|conversion|retention|revenue|speed up)\b/i,
  /\b\d{1,3}\s?%/,
];

const SCOPE_PATTERNS = [
  /\b(mvp|minimum viable|phase (1|one)|first version|first release|v1|version 1|must[- ]have|nice[- ]to[- ]have|out of scope|not in scope|not needed|later|eventually|prototype|pilot|launch with|start (small|simple)|initial release)\b/i,
];

function finding(
  id: DimensionFinding["id"],
  status: DimensionFinding["status"],
  confidence: number,
  summary: string,
  evidence: string[] = [],
): DimensionFinding {
  return { id, status, confidence, summary, evidence: evidence.slice(0, 3) };
}

/* -------------------------------------------------------------------------- */
/* Main analysis                                                               */
/* -------------------------------------------------------------------------- */

export function analyzeInput(rawInput: string): Analysis {
  const input = normalizeInput(rawInput);
  const wordCount = countWords(input);
  const features = detectFeatures(input);
  const constraints = parseConstraints(input, "input");
  const platformDetection = detectPlatform(input);
  const findings: DimensionFinding[] = [];

  // Platform
  const platformStatus = platformDetection.confidence >= 0.75 ? "found" : platformDetection.confidence > 0 ? "partial" : "missing";
  if (platformStatus === "found") {
    findings.push(
      finding("platform", "found", platformDetection.confidence, `Looks like a ${platformDetection.platform.label.toLowerCase()}.`, platformDetection.evidence ? [platformDetection.evidence] : []),
    );
  } else if (platformStatus === "partial") {
    const summary =
      platformDetection.hint === "device"
        ? "Mentions use on phones or tablets, which suggests a responsive web application — confirm the platform."
        : "Mentions building an app or tool, but not which kind — confirm the platform.";
    findings.push(
      finding(
        "platform",
        "partial",
        platformDetection.confidence,
        summary,
        platformDetection.evidence ? [platformDetection.evidence] : [],
      ),
    );
  } else {
    findings.push(finding("platform", "missing", 0, "The kind of product is not clear yet."));
  }

  // Audience
  const audiences = detectAudiences(input);
  if (audiences.specific.length > 0) {
    const labels = audiences.specific.map((item) => item.label.toLowerCase());
    findings.push(
      finding(
        "audience",
        "found",
        0.8,
        `Names ${labels.join(", ")} as the people involved.`,
        audiences.specific.map((item) => item.evidence),
      ),
    );
  } else if (audiences.generic.length > 0) {
    findings.push(
      finding(
        "audience",
        "partial",
        0.4,
        `Mentions ${audiences.generic.map((item) => item.label.toLowerCase()).join(", ")} in general terms — the specific group is not clear.`,
        audiences.generic.map((item) => item.evidence),
      ),
    );
  } else {
    findings.push(finding("audience", "missing", 0, "No audience is named."));
  }

  // Problem
  const problemMatch = findFirst(PROBLEM_PATTERNS, input);
  if (problemMatch) {
    findings.push(
      finding("problem", "found", 0.78, "A pain point or current struggle is described.", [excerptAt(input, problemMatch.index)]),
    );
  } else if (wordCount >= 30) {
    findings.push(
      finding("problem", "partial", 0.35, "There is context about the project, but no explicit problem statement."),
    );
  } else {
    findings.push(finding("problem", "missing", 0, "The pain behind the request is not described."));
  }

  // Features
  if (features.length === 0) {
    findings.push(finding("features", "missing", 0, "No concrete capabilities were mentioned."));
  } else if (features.length === 1) {
    findings.push(
      finding("features", "partial", 0.5, `Mentions one capability: ${features[0].name}.`, [features[0].evidence]),
    );
  } else {
    const confidence = features.length >= 4 ? 0.92 : 0.82;
    findings.push(
      finding(
        "features",
        "found",
        confidence,
        `Mentions ${features.length} capabilities: ${features.map((feature) => feature.name).join(", ")}.`,
        features.slice(0, 2).map((feature) => feature.evidence),
      ),
    );
  }

  // Accounts
  const accountMatch = findFirst(ACCOUNT_PATTERNS, input);
  const accountFeature = features.find((feature) => feature.id === "accounts" || feature.id === "admin");
  if (accountMatch || accountFeature) {
    findings.push(
      finding(
        "accounts",
        "found",
        0.8,
        accountMatch
          ? "Sign-in or access control is mentioned."
          : `A back-office or account capability (${accountFeature?.name.toLowerCase()}) implies some form of protected access.`,
        accountMatch ? [excerptAt(input, accountMatch.index)] : accountFeature ? [accountFeature.evidence] : [],
      ),
    );
  } else {
    findings.push(finding("accounts", "missing", 0, "It is not clear who needs to sign in, or whether accounts are needed at all."));
  }

  // Integrations
  const strongIntegration = findFirst(INTEGRATION_STRONG_PATTERNS, input);
  const softIntegration = findFirst(INTEGRATION_SOFT_PATTERNS, input);
  const impliedIntegration = features.find((feature) => ["payments", "data-exchange", "maps"].includes(feature.id));
  if (strongIntegration) {
    findings.push(
      finding("integrations", "found", 0.75, "Mentions connecting to another tool or service.", [excerptAt(input, strongIntegration.index)]),
    );
  } else if (impliedIntegration) {
    findings.push(
      finding("integrations", "partial", 0.45, "Implies at least one external service (for example a payment or email provider).", [impliedIntegration.evidence]),
    );
  } else if (softIntegration) {
    findings.push(
      finding(
        "integrations",
        "partial",
        0.45,
        `Mentions ${softIntegration.term.toLowerCase()} — confirm whether the product must connect to it.`,
        [excerptAt(input, softIntegration.index)],
      ),
    );
  } else {
    findings.push(finding("integrations", "missing", 0, "No external tools or data sources are mentioned."));
  }

  // Quality
  const qualityHits = QUALITY_PATTERNS.map((item) => ({ label: item.label, match: findFirst([item.pattern], input) })).filter(
    (item): item is { label: string; match: TextMatch } => item.match !== null,
  );
  if (qualityHits.length >= 2) {
    findings.push(
      finding(
        "quality",
        "found",
        0.75,
        `Mentions ${qualityHits.length} quality expectations: ${qualityHits.map((hit) => hit.label).join(", ")}.`,
        qualityHits.slice(0, 2).map((hit) => excerptAt(input, hit.match.index)),
      ),
    );
  } else if (qualityHits.length === 1) {
    findings.push(
      finding("quality", "partial", 0.45, `Mentions one quality expectation: ${qualityHits[0].label}.`, [excerptAt(input, qualityHits[0].match.index)]),
    );
  } else {
    findings.push(finding("quality", "missing", 0, "No non-functional expectations (speed, security, scale, accessibility) are mentioned."));
  }

  // Outcomes
  const outcomeMatch = findFirst(OUTCOMES_PATTERNS, input);
  if (outcomeMatch) {
    findings.push(finding("outcomes", "found", 0.7, "A goal or success signal is stated.", [excerptAt(input, outcomeMatch.index)]));
  } else {
    findings.push(finding("outcomes", "missing", 0, "No success measure or goal is stated."));
  }

  // Constraints
  if (constraints.length >= 2) {
    findings.push(
      finding(
        "constraints",
        "found",
        0.85,
        `Mentions ${constraints.map((constraint) => constraint.label.toLowerCase()).join(", ")}.`,
        constraints.map((constraint) => `${constraint.label}: ${constraint.value}`),
      ),
    );
  } else if (constraints.length === 1) {
    findings.push(
      finding("constraints", "partial", 0.55, `Mentions one constraint — ${constraints[0].label.toLowerCase()}: ${constraints[0].value}.`, [
        `${constraints[0].label}: ${constraints[0].value}`,
      ]),
    );
  } else {
    findings.push(finding("constraints", "missing", 0, "No deadline, budget, team, or technology constraint is mentioned."));
  }

  // Scope
  const scopeMatch = findFirst(SCOPE_PATTERNS, input);
  if (scopeMatch) {
    findings.push(finding("scope", "found", 0.7, "A hint about release scope is given.", [excerptAt(input, scopeMatch.index)]));
  } else {
    findings.push(finding("scope", "missing", 0, "It is not clear how much the first release should cover."));
  }

  const ordered = DIMENSIONS.map((dimension) => findings.find((item) => item.id === dimension.id)).filter(
    (item): item is DimensionFinding => item !== undefined,
  );

  const meanConfidence = ordered.reduce((sum, item) => sum + item.confidence, 0) / ordered.length;
  let specificity: Specificity;
  if (wordCount < 10 || meanConfidence < 0.24) specificity = "vague";
  else if (meanConfidence >= 0.55 && wordCount >= 30) specificity = "detailed";
  else specificity = "partial";

  return {
    input,
    wordCount,
    specificity,
    platform: platformDetection.platform,
    features,
    constraints,
    findings: ordered,
  };
}

export { FEATURE_BY_ID };

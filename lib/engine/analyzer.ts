import { DOMAIN_BY_ID, detectDomain } from "./domains";
import type { DomainDefinition } from "./domains/types";
import { PLATFORM_BY_ID, UNKNOWN_PLATFORM } from "./catalog";
import type {
  Analysis,
  ConstraintKind,
  ConstraintSignal,
  DimensionFinding,
  DomainId,
  DomainInfo,
  FeatureSignal,
  PlatformType,
  Specificity,
} from "./schemas";
import {
  capitalize,
  countWords,
  excerptAt,
  excerptAround,
  findFirst,
  normalizeInput,
  withArticle,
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
  /\b(tool|app|application|system|portal|dashboard|platform) for (the |our |my )?(?:\d+ )?(staff|team|employees|warehouse|operations|crew|agents|workers|volunteers|managers|developers)\b/i,
  /\b(back[- ]?office|admin tool|ops tool|staff portal|employee portal)\b/i,
];
const AUTOMATION_PATTERNS = [/\b(automate|automation|bot|script|scheduled job|scheduled task)\b/i];
const WEBSITE_PATTERNS = [/\b(landing page|website|web site|brochure site|portfolio site|company site|marketing site)\b/i];
const WEB_APP_PATTERNS = [
  /\b(web app|web application|booking system|ordering system|management system|online store|storefront|store|shop|platform|portal|system|tool|dashboard|app|application|saas|software)\b/i,
];
const GENERIC_WEB_TERMS = /^(app|application|software|platform|tool|system|portal|dashboard|saas)$/i;
const UI_WORDS = /\b(app|application|website|portal|dashboard|screen|interface|platform|store|shop|system|tool)\b/i;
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

export const AUDIENCE_TERMS: { key: string; label: string; pattern: RegExp; generic?: boolean }[] = [
  { key: "homeowners", label: "Homeowners", pattern: /\b(homeowners?|home owners?|house owners?)\b/i },
  { key: "family", label: "Family members", pattern: /\b(family members?|household members?|my family|family)\b/i },
  { key: "customers", label: "Customers", pattern: /\b(customers?|clients?|shoppers?|buyers?|patrons?|diners?)\b/i },
  { key: "patients", label: "Patients", pattern: /\b(patients?)\b/i },
  { key: "students", label: "Students", pattern: /\b(students?|pupils?|learners?)\b/i },
  { key: "parents", label: "Parents", pattern: /\b(parents?|guardians?)\b/i },
  { key: "teachers", label: "Teachers", pattern: /\b(teachers?|tutors?|instructors?|lecturers?|professors?)\b/i },
  { key: "doctors", label: "Doctors", pattern: /\b(doctors?|physicians?|clinicians?)\b/i },
  { key: "nurses", label: "Nurses", pattern: /\b(nurses?)\b/i },
  { key: "developers", label: "Developers", pattern: /\b(developers?|software engineers?|programmers?)\b/i },
  { key: "staff", label: "Staff", pattern: /\b(staff|employees?|workers?|team members?|agents?|warehouse team|crew|reception(?:ists?)?)\b/i },
  { key: "members", label: "Members", pattern: /\b(members?|subscribers?)\b/i },
  { key: "residents", label: "Residents", pattern: /\b(residents?|tenants?)\b/i },
  { key: "visitors", label: "Visitors", pattern: /\b(visitors?|tourists?|attendees?)\b/i },
  { key: "sellers", label: "Sellers and suppliers", pattern: /\b(sellers?|vendors?|suppliers?|merchants?)\b/i },
  { key: "managers", label: "Managers and administrators", pattern: /\b(managers?|supervisors?|administrators?|admins?)\b/i },
  { key: "drivers", label: "Drivers", pattern: /\b(drivers?|couriers?)\b/i },
  { key: "applicants", label: "Applicants", pattern: /\b(applicants?|candidates?)\b/i },
  { key: "volunteers", label: "Volunteers", pattern: /\b(volunteers?)\b/i },
  { key: "public", label: "General public", pattern: /\b(general public|the public|public visitors?)\b/i },
  { key: "users", label: "Users", pattern: /\b(users?|people|anyone|everyone)\b/i, generic: true },
  { key: "team", label: "The team", pattern: /\b(our team|the team|my team|internal team)\b/i, generic: true },
];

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

export function detectFeatures(
  input: string,
  domain: DomainDefinition,
  entities: Record<string, string[]>,
): FeatureSignal[] {
  const found: FeatureSignal[] = [];
  for (const feature of domain.features) {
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
  hardware: "Hardware",
  connectivity: "Connectivity",
  safety: "Safety",
};

const TIMELINE_PATTERNS = [
  /\b(?:within|in|over the next|for)\s+(\d{1,2})\s*(days?|weeks?|months?)\b/i,
  /\b(\d{1,2})\s*(day|week|month)s?\b/i,
  /\b(?:by|before|until|for)\s+(january|february|march|april|may|june|july|august|september|october|november|december|easter|christmas|summer|spring|autumn|winter|mother'?s day|father'?s day|end of (?:the )?(?:month|quarter|year))\b/i,
  /\b(next quarter|end of (?:the )?(?:month|quarter|year)|q[1-4])\b/i,
  /\b(asap|as soon as possible|urgent(ly)?|next term|new term|holiday season)\b/i,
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
export const TECH_NAMES: { label: string; pattern: RegExp }[] = [
  { label: "Next.js", pattern: /\bnext\.?js\b/i },
  { label: "React", pattern: /\breact\b/i },
  { label: "React Native", pattern: /\breact native\b/i },
  { label: "Flutter", pattern: /\bflutter\b/i },
  { label: "Node.js", pattern: /\bnode(?:\.?js)?\b/i },
  { label: "Python", pattern: /\bpython\b/i },
  { label: "Django", pattern: /\bdjango\b/i },
  { label: "Flask", pattern: /\bflask\b/i },
  { label: "WordPress", pattern: /\bwordpress\b/i },
  { label: "Shopify", pattern: /\bshopify\b/i },
  { label: "Firebase", pattern: /\bfirebase\b/i },
  { label: "Supabase", pattern: /\bsupabase\b/i },
  { label: "AWS", pattern: /\baws\b/i },
  { label: "Azure", pattern: /\bazure\b/i },
  { label: "Google Cloud", pattern: /\bgoogle cloud\b/i },
  { label: "PHP", pattern: /\bphp\b/i },
  { label: "Laravel", pattern: /\blaravel\b/i },
  { label: "Ruby on Rails", pattern: /\bruby(?: on rails)?\b|\brails\b/i },
  { label: "Java", pattern: /\bjava\b/i },
  { label: "TypeScript", pattern: /\btypescript\b/i },
  { label: "PostgreSQL", pattern: /\bpostgres(?:ql)?\b/i },
  { label: "MySQL", pattern: /\bmysql\b/i },
  { label: "MongoDB", pattern: /\bmongodb\b/i },
  { label: "ESP32", pattern: /\besp32\b/i },
  { label: "Arduino", pattern: /\barduino\b/i },
  { label: "Raspberry Pi", pattern: /\braspberry pi\b/i },
  { label: "Salesforce", pattern: /\bsalesforce\b/i },
  { label: "HubSpot", pattern: /\bhubspot\b/i },
  { label: "Excel", pattern: /\bexcel\b/i },
  { label: "Google Sheets", pattern: /\bgoogle sheets?\b/i },
  { label: "Airtable", pattern: /\bairtable\b/i },
  { label: "Notion", pattern: /\bnotion\b/i },
  { label: "Zapier", pattern: /\bzapier\b/i },
];
const TECH_PHRASES = [/\b(must (?:use|run on|work with|fit)|already (?:use|using|have)|built with|we use|existing (?:website|system|platform|stack|software))\b/i];
const HARDWARE_PATTERNS = [
  /\b(esp32|esp8266|arduino|raspberry pi|relays?|sensors?|microcontrollers?|smart switches?|smart plugs?|smart locks?|controller|hub|gateway|zigbee|z-wave|camera|siren|buzzer)\b/i,
];
const CONNECTIVITY_PATTERNS = [
  /\b(wifi|wi-fi|bluetooth|mqtt|zigbee|z-wave|ethernet|cellular|4g|5g|offline|broadband|local network|router|internet connection)\b/i,
];
const SAFETY_PATTERNS = [
  /\b(safety|fail[- ]safe|manual override|overflow|dry[- ]?run|electrical safety|electrical rules|surge|leak protection|fire safety|shock)\b/i,
];
const COMPLIANCE_PATTERNS = [
  /\b(gdpr|hipaa|pci(?:[- ]dss)?|sox|ferpa|ccpa|wcag|ada compliance|data protection|privacy law|regulat(?:ed|ion|ory)|compliance|audit(?:ed|ing)?)\b/i,
];

function titleCaseKnownWords(value: string): string {
  const months = /\b(january|february|march|april|may|june|july|august|september|october|november|december|mother'?s day|father'?s day)\b/gi;
  const cleaned = value.replace(/^(within|in|over the next|for|by|before|until)\s+/i, "").trim();
  if (!cleaned) return value.trim();
  return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}`.replace(months, (m) => m.charAt(0).toUpperCase() + m.slice(1));
}

function collectLabels(text: string, patterns: { label: string; pattern: RegExp }[]): string[] {
  const labels: string[] = [];
  for (const item of patterns) {
    if (item.pattern.test(text) && !labels.includes(item.label)) labels.push(item.label);
  }
  return labels;
}

const HARDWARE_TERMS = [
  { label: "ESP32", pattern: /\besp32\b/i },
  { label: "Arduino", pattern: /\barduino\b/i },
  { label: "Raspberry Pi", pattern: /\braspberry pi\b/i },
  { label: "relays", pattern: /\brelays?\b/i },
  { label: "sensors", pattern: /\bsensors?\b/i },
  { label: "smart switches", pattern: /\bsmart switches?\b/i },
  { label: "smart plugs", pattern: /\bsmart plugs?\b/i },
  { label: "controller or hub", pattern: /\b(controller|hub|gateway)\b/i },
];
const CONNECTIVITY_TERMS = [
  { label: "Wi-Fi", pattern: /\bwi-?fi\b/i },
  { label: "Bluetooth", pattern: /\bbluetooth\b/i },
  { label: "MQTT", pattern: /\bmqtt\b/i },
  { label: "Zigbee", pattern: /\bzigbee\b/i },
  { label: "Z-Wave", pattern: /\bz-wave\b/i },
  { label: "Ethernet", pattern: /\bethernet\b/i },
  { label: "4G/5G", pattern: /\b(4g|5g)\b/i },
  { label: "offline operation", pattern: /\boffline\b/i },
];
const SAFETY_TERMS = [
  { label: "manual override", pattern: /\bmanual override\b/i },
  { label: "fail-safe behaviour", pattern: /\bfail[- ]safe\b/i },
  { label: "overflow protection", pattern: /\boverflow\b/i },
  { label: "dry-run protection", pattern: /\bdry[- ]?run\b/i },
  { label: "electrical safety", pattern: /\belectrical\b/i },
  { label: "leak protection", pattern: /\bleak\b/i },
];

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
      if (names.length > 0) return names.slice(0, 5).join(", ");
      return excerptAt(text, match.index, 90);
    }
    case "hardware": {
      const labels = collectLabels(text, HARDWARE_TERMS);
      return labels.length > 0 ? `${capitalize(labels.join(", "))}` : excerptAt(text, match.index, 90);
    }
    case "connectivity": {
      const labels = collectLabels(text, CONNECTIVITY_TERMS);
      const cleaned = labels.map((label) => (label === "offline operation" ? "offline operation" : label));
      return cleaned.length > 0 ? `${cleaned.join(", ")}` : excerptAt(text, match.index, 90);
    }
    case "safety": {
      const labels = collectLabels(text, SAFETY_TERMS);
      return labels.length > 0 ? capitalize(labels.join(", ")) : excerptAt(text, match.index, 90);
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
    { kind: "hardware", patterns: HARDWARE_PATTERNS },
    { kind: "connectivity", patterns: CONNECTIVITY_PATTERNS },
    { kind: "safety", patterns: SAFETY_PATTERNS },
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
  /\b(problem|pain point|struggl(e|es|ing)|currently|right now|today we|manually|manual(ly)? (process|work|data entry)|waste|wasting|too slow|slow|hard to|difficult|can'?t|cannot|don'?t have|no way to|lose track|losing track|error[- ]prone|errors?|bottleneck|frustrat\w*|inefficient|overwhelm\w*|too many|hate|takes (too )?(long|hours|days)|keep(s)? calling|keeps calling|spreadsheet|outdated|messy|duplicate|no visibility|not reliable|unreliable|missed|delay(?:s|ed)?|late)\b/i,
];

const NFR_PATTERNS = [
  /\b(fast|speed|performance|secure|security|encrypt\w*|privacy|availability|uptime|24\/7|reliab\w*|fail[- ]safe|offline|accessib\w*|wcag|real[- ]?time|accurate|accuracy|latency|scal\w*|responsive|safety)\b/i,
];

const INTEGRATION_PATTERNS = [
  /\b(integrat\w*|connect(s|ed|ing)? to|sync(s|ed|ing)? with|api|webhooks?|third[- ]party|existing (?:system|software|database|platform|tool)|legacy|erp|crm|quickbooks|xero|salesforce|hubspot|mailchimp|zapier|airtable|payment provider|stripe|paypal|github|gitlab|slack|teams)\b/i,
];

const SUCCESS_PATTERNS = [
  /\b(success (?:measure|metric)s?|kpis?|metrics?|measures? of success|target|conversion rate|retention rate|adoption rate|within \d+ (?:seconds?|minutes?|hours?|days?)|by \d+%?|\d+%)\b/i,
];

const OUTCOME_PATTERNS = [
  /\b(so that|so users?|so they|so people|so staff|so customers|so homeowners|in order to|goal|aim|objective|benefit|faster|easier|allow(?:s)? (?:users|people|staff|customers|homeowners)? ?to|enable (?:users|people|staff))\b/i,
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

export function detectAiMention(input: string): boolean {
  return /\b(ai|a\.i\.|artificial intelligence)\b|\bai[- ]powered\b/i.test(input);
}

export function analyzeInput(rawInput: string, options: { domainHint?: DomainId } = {}): Analysis {
  const input = normalizeInput(rawInput);
  const wordCount = countWords(input);
  const { domain, info: domainInfo } = detectDomain(input, { hint: options.domainHint });
  const entities = { ...(domain.extractEntities?.(input) ?? {}) };
  const features = detectFeatures(input, domain, entities);
  const constraints = parseConstraints(input, "input");
  const platformDetection = detectPlatform(input);
  const audiences = detectAudiences(input);
  const findings: DimensionFinding[] = [];

  /* -------------------------------- Overview -------------------------------- */
  const domainLabel = domain.label.toLowerCase();
  if (wordCount >= 12) {
    const featurePart =
      features.length > 0
        ? ` covering ${features
            .slice(0, 4)
            .map((feature) => feature.name.toLowerCase())
            .join(", ")}`
        : "";
    findings.push(
      finding(
        "overview",
        "found",
        domain.id !== "general" ? 0.9 : 0.72,
        domain.id !== "general"
          ? `Describes ${withArticle(domainLabel)} project${featurePart}.`
          : `Describes a project${featurePart}.`,
        [excerptAt(input, 0, 140)],
      ),
    );
  } else {
    findings.push(
      finding("overview", "partial", 0.45, "The request is very short; the project overview needs more detail.", [
        excerptAt(input, 0, 140),
      ]),
    );
  }

  /* --------------------------------- Problem -------------------------------- */
  const problemMatch = findFirst(PROBLEM_PATTERNS, input);
  if (problemMatch) {
    findings.push(
      finding("problem", "found", 0.85, "A pain point or current struggle is described.", [
        excerptAt(input, problemMatch.index),
      ]),
    );
  } else if (domain.id !== "general") {
    findings.push(
      finding(
        "problem",
        "partial",
        0.45,
        "No explicit pain point is stated; a domain-specific problem can be inferred from the request and needs confirmation.",
        [excerptAt(input, 0)],
      ),
    );
  } else if (wordCount >= 25) {
    findings.push(
      finding("problem", "partial", 0.35, "There is context about the project, but no explicit problem statement."),
    );
  } else {
    findings.push(finding("problem", "missing", 0, "The pain behind the request is not described."));
  }

  /* ---------------------------------- Users --------------------------------- */
  if (audiences.specific.length > 0) {
    const labels = audiences.specific.map((item) => item.label.toLowerCase());
    findings.push(
      finding(
        "users",
        "found",
        0.85,
        `Names ${labels.join(", ")} as the people involved.`,
        audiences.specific.map((item) => item.evidence),
      ),
    );
  } else if (audiences.generic.length > 0) {
    findings.push(
      finding(
        "users",
        "partial",
        0.4,
        `Mentions ${audiences.generic.map((item) => item.label.toLowerCase()).join(", ")} in general terms — the specific group is not clear.`,
        audiences.generic.map((item) => item.evidence),
      ),
    );
  } else {
    findings.push(
      finding(
        "users",
        "missing",
        0,
        domain.id !== "general"
          ? "No audience is named in the request; the domain gives a starting point, but target users still need confirming."
          : "No audience is named in the request.",
      ),
    );
  }

  /* -------------------------------- Functional ------------------------------ */
  if (features.length === 0) {
    findings.push(finding("functional", "missing", 0, "No concrete capabilities were mentioned."));
  } else if (features.length === 1) {
    findings.push(
      finding("functional", "partial", 0.55, `Mentions one capability: ${features[0].name}.`, [features[0].evidence]),
    );
  } else {
    findings.push(
      finding(
        "functional",
        "found",
        features.length >= 3 ? 0.92 : 0.8,
        `Mentions ${features.length} capabilities: ${features.map((feature) => feature.name).join(", ")}.`,
        features.slice(0, 2).map((feature) => feature.evidence),
      ),
    );
  }

  /* ----------------------------- Non-functional ----------------------------- */
  const nfrMatch = findFirst(NFR_PATTERNS, input);
  if (nfrMatch) {
    findings.push(
      finding("nonFunctional", "found", 0.75, "A quality or reliability requirement is mentioned.", [
        excerptAt(input, nfrMatch.index),
      ]),
    );
  } else {
    findings.push(
      finding(
        "nonFunctional",
        "missing",
        0,
        domain.id !== "general"
          ? "No non-functional requirements were stated; domain-appropriate baselines are proposed as assumptions."
          : "No non-functional requirements were stated; baseline web standards are assumed.",
      ),
    );
  }

  /* ---------------------------- Platform & technology ----------------------- */
  const platformStatus: DimensionFinding["status"] =
    platformDetection.confidence >= 0.75 ? "found" : platformDetection.confidence > 0 ? "partial" : "missing";
  const techConstraints = constraints.filter(
    (item) => item.kind === "tech" || item.kind === "hardware" || item.kind === "connectivity",
  );
  if (platformStatus === "found" && techConstraints.length > 0) {
    findings.push(
      finding(
        "platform",
        "found",
        0.85,
        `${platformDetection.platform.label} is named, with ${techConstraints.map((item) => item.value).join("; ")}.`,
        platformDetection.evidence ? [platformDetection.evidence] : [],
      ),
    );
  } else if (platformStatus === "found") {
    findings.push(
      finding(
        "platform",
        "partial",
        0.6,
        `${platformDetection.platform.label} is named, but the technology stack and hardware or tools are not specified.`,
        platformDetection.evidence ? [platformDetection.evidence] : [],
      ),
    );
  } else if (platformStatus === "partial") {
    const summary =
      platformDetection.hint === "device"
        ? "Mentions use on phones or tablets, which suggests a responsive web application — confirm the platform."
        : "Mentions building an app or tool, but not which kind — confirm the platform and technology.";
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
    findings.push(finding("platform", "missing", 0, "The kind of product and its technology are not clear yet."));
  }

  /* ------------------------------- Constraints ------------------------------ */
  if (constraints.length >= 2) {
    findings.push(
      finding(
        "constraints",
        "found",
        0.82,
        `States constraints: ${constraints.map((item) => `${item.label.toLowerCase()} (${item.value})`).join(", ")}.`,
        constraints.map((item) => item.value).slice(0, 2),
      ),
    );
  } else if (constraints.length === 1) {
    findings.push(
      finding(
        "constraints",
        "partial",
        0.5,
        `States one constraint: ${constraints[0].label.toLowerCase()} (${constraints[0].value}).`,
        [constraints[0].value],
      ),
    );
  } else {
    const labels = domain.constraints.map((slot) => slot.label.toLowerCase());
    findings.push(
      finding(
        "constraints",
        "missing",
        0,
        labels.length > 0
          ? `No ${labels.join(", ")} constraints are stated.`
          : "No timeline, budget, or other constraints are stated.",
      ),
    );
  }

  /* ------------------------------- Integrations ----------------------------- */
  const integrationMatch = findFirst(INTEGRATION_PATTERNS, input);
  if (integrationMatch) {
    findings.push(
      finding("integrations", "found", 0.78, "An integration or external system is mentioned.", [
        excerptAt(input, integrationMatch.index),
      ]),
    );
  } else {
    findings.push(
      finding(
        "integrations",
        "missing",
        0,
        domain.id !== "general"
          ? "No external systems are named; likely dependencies are listed in the brief for confirmation."
          : "No integrations or external dependencies are named yet.",
      ),
    );
  }

  /* --------------------------------- Metrics -------------------------------- */
  const metricMatch = findFirst(SUCCESS_PATTERNS, input);
  if (metricMatch) {
    findings.push(
      finding("metrics", "found", 0.75, "A success measure or target is mentioned.", [
        excerptAt(input, metricMatch.index),
      ]),
    );
  } else {
    findings.push(
      finding(
        "metrics",
        "missing",
        0,
        domain.id !== "general"
          ? "No success measures are stated; domain-relevant measures are proposed in the brief for confirmation."
          : "No success measures are stated; suggested measures are proposed for confirmation.",
      ),
    );
  }

  /* -------------------------------- Outcomes -------------------------------- */
  const outcomeMatch = findFirst(OUTCOME_PATTERNS, input);
  if (outcomeMatch) {
    findings.push(
      finding("outcomes", "found", 0.78, "The expected outcome or goal is described.", [
        excerptAt(input, outcomeMatch.index),
      ]),
    );
  } else if (features.length > 0) {
    findings.push(
      finding(
        "outcomes",
        "partial",
        0.45,
        "The expected outcome is implied by the requested capabilities and is inferred in the brief.",
        [features[0].evidence],
      ),
    );
  } else {
    findings.push(finding("outcomes", "missing", 0, "The expected outcome is not described."));
  }

  /* ------------------------------- Specificity ------------------------------ */
  const concrete = findings.filter((item) => item.status === "found").length;
  const specificity: Specificity =
    wordCount >= 55 && concrete >= 5 ? "detailed" : wordCount >= 20 && concrete >= 2 ? "partial" : "vague";

  const info: DomainInfo = domainInfo;
  return {
    input,
    wordCount,
    specificity,
    domain: info,
    platform: platformDetection.platform,
    features,
    constraints,
    context: entities,
    findings,
  };
}

export function domainForAnalysis(analysis: Analysis): DomainDefinition {
  return DOMAIN_BY_ID[analysis.domain.id] ?? DOMAIN_BY_ID.general;
}

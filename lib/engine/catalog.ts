import type { PlatformType, QuestionOption } from "./schemas";

/* -------------------------------------------------------------------------- */
/* Features                                                                    */
/* -------------------------------------------------------------------------- */

export interface FeatureDefinition {
  id: string;
  name: string;
  patterns: RegExp[];
  /** Functional requirement wording used in the brief. */
  requirement: string;
  /** User need wording used under target users. */
  need: string;
  /** Optional success measure tied to this feature. */
  measure?: string;
  /** Internal features shape staff needs differently. */
  internal?: boolean;
}

export const FEATURES: FeatureDefinition[] = [
  {
    id: "accounts",
    name: "Accounts & sign-in",
    patterns: [
      /\b(log ?in|logged in|sign ?in|sign ?up|signup|register|registration|password|authentication|two[- ]factor|sso|user profiles?|customer portal|my account|user accounts?|customer accounts?)\b/i,
    ],
    requirement:
      "Users can create an account, sign in securely, and manage their own profile and history.",
    need: "Sign in once and pick up where they left off",
    measure: "Users who return and sign in again",
  },
  {
    id: "payments",
    name: "Online payments",
    patterns: [
      /\b(pay(ment|ments)?|pay online|paid online|stripe|paypal|checkout|billing|invoices?|subscriptions?|credit card|debit card|card details|take payments?)\b/i,
    ],
    requirement:
      "Customers can pay online by card through a payment provider, with confirmation shown immediately and receipts available afterwards.",
    need: "Pay securely without handing over card details by phone",
    measure: "Share of orders paid online rather than in person",
  },
  {
    id: "booking",
    name: "Booking & scheduling",
    patterns: [
      /\b(book(ing|ings)?|appointments?|schedul(e|es|ing)|reserv(e|es|ation|ations)|time slots?|availability|slot)\b/i,
    ],
    requirement:
      "Customers can view availability, choose a time slot, and confirm, reschedule, or cancel a booking.",
    need: "Book or change an appointment without a phone call",
    measure: "Bookings made without a phone call",
  },
  {
    id: "ordering",
    name: "Online ordering",
    patterns: [
      /\b(order(s|ing)? online|online orders?|place (an )?order|pre-?order|takeaway|pickup|click and collect|shopping cart|\bcart\b|basket)\b/i,
      /\b(customers?|clients?|people|users?) (can |will |want to )?order\b/i,
    ],
    requirement:
      "Customers can browse what is available, build an order, and submit it with clear pickup or delivery details.",
    need: "Order what they want in a few taps",
    measure: "Orders placed per week",
  },
  {
    id: "catalog",
    name: "Catalog & listings",
    patterns: [
      /\b(catalog(ue)?|listings?|menu|products?|courses?|properties|property|price list|packages)\b/i,
    ],
    requirement:
      "An organised catalog of products, services, or listings can be browsed, with prices and descriptions kept up to date.",
    need: "See what is available and what it costs",
  },
  {
    id: "search",
    name: "Search & filtering",
    patterns: [/\b(search(ing)?|filter(ing|s)?|sort by|browse by|look ?up)\b/i],
    requirement:
      "Users can search and filter records by the attributes that matter most, with results updating as they type.",
    need: "Find the right item without scrolling through everything",
  },
  {
    id: "notifications",
    name: "Notifications & reminders",
    patterns: [
      /\b(notif(y|ication|ications)|remind(er|ers)?|alerts?|sms|text messages?|push notifications?|confirmation emails?|email confirmations?|automatic emails?)\b/i,
    ],
    requirement:
      "The system sends automatic confirmations and reminders by email or SMS at the moments that matter.",
    need: "Get a confirmation and a reminder without chasing anyone",
    measure: "Reduction in no-shows after reminders go live",
  },
  {
    id: "messaging",
    name: "Messaging",
    patterns: [/\b(chat|inbox|messages?|messaging|comments?|forum|discussion|direct message|whatsapp)\b/i],
    requirement:
      "Users can exchange messages in context, with the conversation kept alongside the record it belongs to.",
    need: "Ask a question and get an answer in one place",
  },
  {
    id: "dashboard",
    name: "Dashboards & reporting",
    patterns: [/\b(dashboards?|reports?|reporting|analytics|insights?|metrics|statistics|stats)\b/i],
    requirement:
      "A dashboard shows current activity and key totals, with filters and exportable reports.",
    need: "See what is happening at a glance",
    internal: true,
  },
  {
    id: "uploads",
    name: "File uploads",
    patterns: [/\b(upload(s|ing)?|attach(ments?)?|photos?|images?|documents?|pdfs?|scans?)\b/i],
    requirement:
      "Users can attach photos, documents, or other files to records, with file type and size checks.",
    need: "Send a photo or document with their request",
  },
  {
    id: "maps",
    name: "Maps & location",
    patterns: [
      /\b(maps?|locations?|nearby|geolocat\w*|delivery (address|route|area)s?|track(ing)? (the )?(delivery|order|driver|vehicle)|gps|directions)\b/i,
    ],
    requirement:
      "Addresses are captured and shown on a map, with distance or route information where it affects the workflow.",
    need: "See where something is and how to get there",
  },
  {
    id: "inventory",
    name: "Inventory tracking",
    patterns: [/\b(inventory|stock levels?|stock|warehouse|suppliers?|restock|purchase orders?|sku)\b/i],
    requirement:
      "Stock levels update whenever items are added, used, or sold, and low-stock items are flagged.",
    need: "Know what is in stock without counting by hand",
    measure: "Stock-outs caught before they affect customers",
    internal: true,
  },
  {
    id: "admin",
    name: "Admin & moderation",
    patterns: [
      /\b(admin(istrator|istration)?|back ?office|moderat(e|ion|or)|manage (users|orders|listings|content|bookings)|approval queue)\b/i,
    ],
    requirement:
      "Staff can view, edit, and approve records from a protected back office, with a record of who changed what.",
    need: "Manage day-to-day records without asking a developer",
    internal: true,
  },
  {
    id: "content",
    name: "Content management",
    patterns: [/\b(cms|blog|articles?|news|content management|publish(ing)?)\b/i],
    requirement:
      "Editable content such as pages or articles can be updated by the team without code changes.",
    need: "Read up-to-date information",
  },
  {
    id: "workflow",
    name: "Approvals & workflow",
    patterns: [
      /\b(workflow|pipeline|kanban|tickets?|tasks?|assign(ed|ment)?|approv(e|al|als)|status tracking|stages?)\b/i,
    ],
    requirement:
      "Records move through defined stages, with an owner assigned at each stage and the current status visible to everyone.",
    need: "Know what stage a request is at and who owns it next",
    internal: true,
  },
  {
    id: "reviews",
    name: "Reviews & ratings",
    patterns: [/\b(reviews?|ratings?|testimonials?|feedback)\b/i],
    requirement:
      "Customers can leave a rating and review after an interaction, and staff can moderate responses.",
    need: "See what other customers thought",
  },
  {
    id: "intake",
    name: "Forms & intake",
    patterns: [
      /\b(forms?|application forms?|applications|intake|questionnaire|survey|submissions?|apply online|enquiry form|inquiry form)\b/i,
    ],
    requirement:
      "A structured form captures requests with required fields and validation, and submissions are stored for review.",
    need: "Submit their details once, correctly",
  },
  {
    id: "matching",
    name: "Matching & recommendations",
    patterns: [
      /\b(match(ing)?|recommend(ation|ations|ed)?|suggest(ion|ions)?|connect (buyers|people|users|customers))\b/i,
    ],
    requirement:
      "The system suggests relevant matches based on stated preferences, with the criteria visible to users.",
    need: "Be shown options that fit what they asked for",
  },
  {
    id: "realtime",
    name: "Live updates",
    patterns: [
      /\b(real[- ]?time|live (updates?|chat|tracking|status|map)|instant(ly)? updates?|see (updates|changes) instantly)\b/i,
    ],
    requirement:
      "Changes made by one user appear for others within seconds without a manual refresh.",
    need: "See the latest status without refreshing",
  },
  {
    id: "video",
    name: "Voice & video calls",
    patterns: [/\b(video calls?|voice calls?|video chats?|conferenc(e|ing)|webinars?)\b/i],
    requirement: "Users can start or join scheduled voice or video calls from inside the product.",
    need: "Talk face to face without switching tools",
  },
  {
    id: "data-exchange",
    name: "Import & export",
    patterns: [/\b(import(s|ing)?|export(s|ing)?|csv|bulk upload|download (data|reports?))\b/i],
    requirement:
      "Records can be imported from CSV and exported back out for backup or reporting.",
    need: "Keep using spreadsheets when they need to",
  },
];

export const FEATURE_BY_ID: Record<string, FeatureDefinition> = Object.fromEntries(
  FEATURES.map((feature) => [feature.id, feature]),
);

export const FEATURE_QUESTION_IDS = [
  "accounts",
  "payments",
  "booking",
  "search",
  "notifications",
  "messaging",
  "dashboard",
  "uploads",
  "admin",
  "reviews",
  "workflow",
  "intake",
];

export function featureQuestionOptions(excludeIds: string[]): QuestionOption[] {
  const excluded = new Set(excludeIds);
  return FEATURE_QUESTION_IDS.filter((id) => !excluded.has(id))
    .map((id) => FEATURE_BY_ID[id])
    .filter(Boolean)
    .slice(0, 10)
    .map((feature) => ({ value: feature.id, label: feature.name }));
}

/* -------------------------------------------------------------------------- */
/* Platform                                                                    */
/* -------------------------------------------------------------------------- */

export const PLATFORM_TYPES: PlatformType[] = [
  { id: "web-app", label: "Web application", noun: "web app" },
  { id: "mobile-app", label: "Mobile app", noun: "mobile app" },
  { id: "internal-tool", label: "Internal tool", noun: "internal tool" },
  { id: "website", label: "Website", noun: "website" },
  { id: "api", label: "API or integration", noun: "integration" },
  { id: "automation", label: "Automation or workflow", noun: "automation" },
];

export const UNKNOWN_PLATFORM: PlatformType = {
  id: "unknown",
  label: "Not specified",
  noun: "project",
};

export const PLATFORM_BY_ID: Record<string, PlatformType> = Object.fromEntries(
  PLATFORM_TYPES.map((platform) => [platform.id, platform]),
);

export const PLATFORM_DETAILS: Record<string, { description: string; constraint: string }> = {
  "web-app": {
    description: "Browser-based and used on desktop and mobile.",
    constraint: "Web application — runs in the browser on desktop and mobile.",
  },
  "mobile-app": {
    description: "Installed on iOS and/or Android phones.",
    constraint: "Mobile app — installed on iOS and/or Android phones.",
  },
  "internal-tool": {
    description: "Used by staff rather than the general public.",
    constraint: "Internal tool — used by staff, not the general public.",
  },
  website: {
    description: "A public site focused on information and enquiries.",
    constraint: "Website — public-facing, focused on information and enquiries.",
  },
  api: {
    description: "Connects or automates systems rather than serving an interface.",
    constraint: "API or integration — connects systems rather than serving an interface.",
  },
  automation: {
    description: "Automates a manual process.",
    constraint: "Automation — replaces a manual process with automated steps.",
  },
};

export const PLATFORM_OPTIONS: QuestionOption[] = [
  { value: "web-app", label: "Web application", hint: "Runs in a browser on desktop and mobile" },
  { value: "mobile-app", label: "Mobile app", hint: "Installed on iOS and/or Android" },
  { value: "internal-tool", label: "Internal tool", hint: "Used by your team, not the public" },
  { value: "website", label: "Website", hint: "Information and enquiries, light interactivity" },
  { value: "api", label: "API or integration", hint: "Connects or automates existing systems" },
  { value: "automation", label: "Automation or workflow", hint: "Replaces a manual process" },
];

/* -------------------------------------------------------------------------- */
/* Audience                                                                    */
/* -------------------------------------------------------------------------- */

export interface AudienceProfile {
  name: string;
  description: string;
  kind: "external" | "internal" | "public";
}

export const AUDIENCE_PROFILES: Record<string, AudienceProfile> = {
  customers: {
    name: "Customers or clients",
    description: "External people who use the product to buy, book, or get service from you.",
    kind: "external",
  },
  staff: {
    name: "Internal staff",
    description: "Team members who run day-to-day work inside the product.",
    kind: "internal",
  },
  public: {
    name: "General public",
    description: "Anyone who visits, without a pre-existing relationship with the business.",
    kind: "public",
  },
  partners: {
    name: "Partners or suppliers",
    description: "External organisations that work with the business.",
    kind: "external",
  },
};

export const AUDIENCE_OPTIONS: QuestionOption[] = [
  { value: "customers", label: "Customers or clients", hint: "People who buy from or book with you" },
  { value: "staff", label: "Internal staff", hint: "Your team, using it to run the work" },
  { value: "both", label: "Customers and staff", hint: "A public side and a staff side" },
  { value: "public", label: "General public", hint: "Anyone, with no existing relationship" },
  { value: "partners", label: "Partners or suppliers", hint: "Other organisations you work with" },
];

export interface AudienceTerm {
  key: string;
  label: string;
  pattern: RegExp;
  generic?: boolean;
}

export const AUDIENCE_TERMS: AudienceTerm[] = [
  { key: "customers", label: "Customers", pattern: /\b(customers?|clients?|shoppers?|buyers?|guests?|patrons?|diners?)\b/i },
  { key: "patients", label: "Patients", pattern: /\b(patients?)\b/i },
  { key: "students", label: "Students", pattern: /\b(students?|pupils?|learners?)\b/i },
  { key: "parents", label: "Parents", pattern: /\b(parents?|guardians?)\b/i },
  { key: "teachers", label: "Teachers", pattern: /\b(teachers?|tutors?|instructors?)\b/i },
  { key: "staff", label: "Staff", pattern: /\b(staff|employees?|workers?|team members?|agents?|warehouse team|crew)\b/i },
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

/* -------------------------------------------------------------------------- */
/* Accounts                                                                    */
/* -------------------------------------------------------------------------- */

export const ACCOUNT_OPTIONS: QuestionOption[] = [
  { value: "everyone", label: "Customers sign in", hint: "Each customer has their own account" },
  { value: "staff", label: "Staff only", hint: "A protected workspace for the team" },
  { value: "admins", label: "Administrators only", hint: "A small number of people manage the system" },
  { value: "none", label: "No accounts needed", hint: "Everything works without signing in" },
];

/* -------------------------------------------------------------------------- */
/* Integrations                                                                */
/* -------------------------------------------------------------------------- */

export const INTEGRATION_OPTIONS: QuestionOption[] = [
  { value: "payments", label: "Payments provider", hint: "For example Stripe or PayPal" },
  { value: "email", label: "Email or SMS sending", hint: "Confirmations, reminders, account messages" },
  { value: "spreadsheets", label: "Spreadsheets or CSV files", hint: "Import or export with Excel or Google Sheets" },
  { value: "existing-system", label: "An existing system or database", hint: "Something the business already runs on" },
  { value: "calendar", label: "Calendar sync", hint: "Google or Outlook calendars" },
  { value: "maps", label: "Maps and location services", hint: "Addresses, routes, distance" },
  { value: "none", label: "None — standalone", hint: "No connections in the first release" },
];

export interface IntegrationRequirement {
  /** When set, selecting this integration adds the matching feature requirement. */
  featureId?: string;
  title: string;
  detail: string;
}

export const INTEGRATION_REQUIREMENTS: Record<string, IntegrationRequirement> = {
  payments: { featureId: "payments", title: "Online payments", detail: "" },
  email: { featureId: "notifications", title: "Notifications & reminders", detail: "" },
  maps: { featureId: "maps", title: "Maps & location", detail: "" },
  spreadsheets: {
    featureId: "data-exchange",
    title: "Import & export",
    detail: "",
  },
  calendar: {
    title: "Calendar sync",
    detail: "Bookings appear in and respect the connected Google or Outlook calendar.",
  },
  "existing-system": {
    title: "Integration with an existing system",
    detail:
      "Exchange data with the existing system through a documented, secure connection. Confirm which records move, in which direction, and how often.",
  },
};

/* -------------------------------------------------------------------------- */
/* Quality attributes                                                          */
/* -------------------------------------------------------------------------- */

export interface QualityDefinition {
  title: string;
  detail: string;
}

export const QUALITY_OPTIONS: QuestionOption[] = [
  { value: "fast", label: "Fast on mobile networks", hint: "Core screens usable within about 2.5 seconds on 4G" },
  { value: "scale", label: "Ready to grow", hint: "Handles growing traffic without a rebuild" },
  { value: "security", label: "Strong security and privacy", hint: "Server-side access checks and data protection" },
  { value: "accessibility", label: "Accessible to WCAG 2.1 AA", hint: "Keyboard and screen-reader friendly" },
  { value: "realtime", label: "Real-time updates", hint: "Changes appear without a refresh" },
  { value: "offline", label: "Works on poor connections", hint: "Tolerates slow or dropped networks" },
  { value: "uptime", label: "High availability", hint: "Dependable during operating hours" },
];

export const QUALITY_DEFINITIONS: Record<string, QualityDefinition> = {
  fast: {
    title: "Performance on mobile networks",
    detail: "Primary screens become usable within about 2.5 seconds on a mid-range phone over 4G.",
  },
  scale: {
    title: "Scale",
    detail: "Traffic and data growth are handled without a rebuild; confirm expected volumes before launch.",
  },
  security: {
    title: "Security & privacy",
    detail: "Access is checked on the server, personal data is encrypted in transit, and only the data actually needed is collected.",
  },
  accessibility: {
    title: "Accessibility",
    detail: "Meets WCAG 2.1 AA: keyboard operable, labelled controls, visible focus states, and sufficient colour contrast.",
  },
  realtime: {
    title: "Real-time updates",
    detail: "Changes made by one user appear for others within seconds without a manual refresh.",
  },
  offline: {
    title: "Low-connectivity tolerance",
    detail: "Core read views remain usable on slow or unreliable connections, and typed input is not lost when the network drops.",
  },
  uptime: {
    title: "Availability",
    detail: "The product is dependable during operating hours; agree a monthly uptime target before launch.",
  },
};

/* -------------------------------------------------------------------------- */
/* Outcomes                                                                    */
/* -------------------------------------------------------------------------- */

export interface OutcomeDefinition {
  summary: string;
  measures: string[];
}

export const OUTCOMES_OPTIONS: QuestionOption[] = [
  { value: "save-time", label: "Save time on manual work", hint: "Fewer repeat steps and less admin" },
  { value: "grow-revenue", label: "Increase sales or bookings", hint: "More orders, bookings, or revenue" },
  { value: "reach", label: "Reach new customers or users", hint: "A channel that does not exist today" },
  { value: "reduce-errors", label: "Reduce errors and rework", hint: "Fewer mistakes and corrections" },
  { value: "centralise", label: "Give the team one place to work", hint: "Replace scattered tools and notes" },
  { value: "replace-tool", label: "Replace an outdated tool", hint: "Retire something that no longer fits" },
];

export const OUTCOMES_DEFINITIONS: Record<string, OutcomeDefinition> = {
  "save-time": {
    summary: "Less time spent on manual admin work.",
    measures: ["Hours saved per week on manual steps", "Manual steps removed from the current process"],
  },
  "grow-revenue": {
    summary: "More sales or bookings coming through the product.",
    measures: ["Completed orders or bookings per month", "Visitor-to-order conversion rate"],
  },
  reach: {
    summary: "New customers reached through a channel that did not exist before.",
    measures: ["New customers acquired per month", "Enquiries or sign-ups from the new channel"],
  },
  "reduce-errors": {
    summary: "Fewer mistakes and less rework in day-to-day operations.",
    measures: ["Error or rework rate in the current process", "Time spent correcting mistakes each week"],
  },
  centralise: {
    summary: "The team works from one shared place instead of scattered tools.",
    measures: ["Share of records kept in the new system", "Time to find the current status of a record"],
  },
  "replace-tool": {
    summary: "An outdated tool is retired without losing data or workflow.",
    measures: ["Users moved off the old tool", "Tasks completed in the new system without falling back"],
  },
};

/* -------------------------------------------------------------------------- */
/* Scope                                                                       */
/* -------------------------------------------------------------------------- */

export interface ScopeDefinition {
  constraint: string;
  overview: string;
  /** Selected capabilities become "Should have" rather than "Must have". */
  softerPriorities: boolean;
}

export const SCOPE_OPTIONS: QuestionOption[] = [
  { value: "mvp", label: "Smallest useful release", hint: "One core workflow, shipped fast" },
  { value: "complete", label: "Full first version", hint: "Ready for all primary users at launch" },
  { value: "prototype", label: "Prototype or pilot", hint: "Validate the idea with a small group" },
];

export const SCOPE_DEFINITIONS: Record<string, ScopeDefinition> = {
  mvp: {
    constraint: "Smallest useful release — one core workflow, shipped fast.",
    overview:
      "The first release is scoped as the smallest useful version: one core workflow, shipped fast, with everything else deferred.",
    softerPriorities: false,
  },
  complete: {
    constraint: "Full first version — ready for all primary users at launch.",
    overview:
      "The first release is scoped as a complete first version, ready for all primary users at launch.",
    softerPriorities: false,
  },
  prototype: {
    constraint: "Prototype or pilot — validate the idea with a small group before wider rollout.",
    overview:
      "The first release is scoped as a prototype or pilot to validate the idea with a small group before a wider rollout.",
    softerPriorities: true,
  },
};

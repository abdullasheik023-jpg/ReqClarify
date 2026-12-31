import type { DomainDefinition, DomainFeature, QuestionContext } from "./types";

const features: DomainFeature[] = [
  {
    id: "accounts",
    name: "Accounts & sign-in",
    patterns: [
      /\b(log ?in|logged in|sign ?in|sign ?up|signup|register|registration|password|authentication|two[- ]factor|sso|user profiles?|customer portal|my account|user accounts?|customer accounts?)\b/i,
    ],
    detail:
      "Users can create an account, sign in securely, and manage their own profile and history.",
    need: "Sign in once and pick up where they left off",
    metric: { metric: "Returning users who sign in again", detail: "Share of users who return and sign in during a month." },
  },
  {
    id: "payments",
    name: "Online payments",
    patterns: [
      /\b(pay(?:ment|ments)? online|online pay(?:ment|ments)?|take payments?|accept payments?|stripe|paypal|credit card|debit card|pay by card)\b/i,
    ],
    detail:
      "Customers can pay online by card through a payment provider, with confirmation shown immediately and receipts available afterwards.",
    need: "Pay securely without handing over card details by phone",
    metric: { metric: "Payments completed online", detail: "Share of payments completed online rather than in person." },
  },
  {
    id: "booking",
    name: "Booking & scheduling",
    patterns: [
      /\b(book(?:ing|ings)? (?:system|app|online)?|appointments?|schedul(?:e|es|ing) (?:appointments?|visits?|sessions?)|reserv(?:e|es|ations?)|time slots?|availability)\b/i,
    ],
    detail:
      "Customers can view availability, choose a time slot, and confirm, reschedule, or cancel a booking.",
    need: "Book or change an appointment without a phone call",
    metric: { metric: "Bookings made without a phone call", detail: "Share of bookings completed online without staff involvement." },
  },
  {
    id: "ordering",
    name: "Online ordering",
    patterns: [
      /\b(order(s|ing)? online|online orders?|place (?:an )?order|pre-?order|takeaway|pickup|click and collect|shopping cart|\bcart\b|basket)\b/i,
    ],
    detail:
      "Customers can browse what is available, build an order, and submit it with clear pickup or delivery details.",
    need: "Order what they want in a few taps",
    metric: { metric: "Orders placed per week", detail: "Number of orders submitted through the system each week." },
  },
  {
    id: "catalog",
    name: "Catalog & listings",
    patterns: [/\b(catalog(?:ue)?|listings?|menu|price list|packages|range of (?:products|services))\b/i],
    detail:
      "An organised catalog of products, services, or listings can be browsed, with prices and descriptions kept up to date.",
    need: "See what is available and what it costs",
  },
  {
    id: "search",
    name: "Search & filtering",
    patterns: [/\b(search(?:ing)?|filter(?:ing|s)?|sort by|browse by|look ?up)\b/i],
    detail:
      "Users can search and filter records by the attributes that matter most, with results updating as they type.",
    need: "Find the right item without scrolling through everything",
    metric: { metric: "Search success rate", detail: "Share of searches that lead to a useful result." },
  },
  {
    id: "notifications",
    name: "Notifications & reminders",
    patterns: [
      /\b(notif(?:y|ication|ications)|remind(?:er|ers)?|alerts?|sms|text messages?|push notifications?|confirmation emails?|email confirmations?|automatic emails?)\b/i,
    ],
    detail:
      "The system sends automatic notifications by email, SMS, or in-app message when the events the user cares about happen.",
    need: "Get a confirmation or reminder without chasing anyone",
    metric: { metric: "Time to notify users of an event", detail: "Average time between an event and the notification reaching the user." },
  },
  {
    id: "messaging",
    name: "Messaging",
    patterns: [/\b(chat|inbox|messages?|messaging|comments?|forum|discussion|direct message|whatsapp)\b/i],
    detail:
      "Users can exchange messages in context, with the conversation kept alongside the record it belongs to.",
    need: "Ask a question and get an answer in one place",
  },
  {
    id: "dashboard",
    name: "Dashboards & reporting",
    patterns: [/\b(dashboards?|reports?|reporting|analytics|insights?|metrics|statistics|stats)\b/i],
    detail:
      "A dashboard shows current activity and key totals, with filters and exportable reports.",
    need: "See what is happening at a glance",
    internal: true,
    metric: { metric: "Time to find a current status", detail: "Time for a staff member to find the current status of a record." },
  },
  {
    id: "uploads",
    name: "File uploads",
    patterns: [/\b(upload(s|ing)?|attach(ments?)?|photos?|images?|documents?|pdfs?|scans?)\b/i],
    detail:
      "Users can attach photos, documents, or other files to records, with file type and size checks.",
    need: "Send a photo or document with their request",
  },
  {
    id: "maps",
    name: "Maps & location",
    patterns: [
      /\b(maps?|locations?|nearby|geolocat\w*|delivery (address|route|area)s?|track(?:ing)? (?:the )?(?:delivery|order|driver|vehicle)|gps|directions)\b/i,
    ],
    detail:
      "Addresses are captured and shown on a map, with distance or route information where it affects the workflow.",
    need: "See where something is and how to get there",
  },
  {
    id: "inventory",
    name: "Inventory tracking",
    patterns: [/\b(inventory|stock levels?|stock|warehouse|restock|purchase orders?|sku)\b/i],
    detail:
      "Stock levels update whenever items are added, used, or sold, and low-stock items are flagged.",
    need: "Know what is in stock without counting by hand",
    internal: true,
    metric: { metric: "Stock-outs caught before they affect customers", detail: "Low-stock items flagged before they reach zero." },
  },
  {
    id: "admin",
    name: "Admin & moderation",
    patterns: [
      /\b(admin(istrator|istration)?|back ?office|moderat(e|ion|or)|manage (users|orders|listings|content|bookings|records)|approval queue)\b/i,
    ],
    detail:
      "Staff can view, edit, and approve records from a protected back office, with a record of who changed what.",
    need: "Manage day-to-day records without asking a developer",
    internal: true,
  },
  {
    id: "content",
    name: "Content management",
    patterns: [/\b(cms|blog|articles?|news|content management|publish(?:ing)?)\b/i],
    detail:
      "Editable content such as pages or articles can be updated by the team without code changes.",
    need: "Read up-to-date information",
  },
  {
    id: "workflow",
    name: "Approvals & workflow",
    patterns: [
      /\b(workflow|pipeline|kanban|tickets?|assign(?:ed|ment)?|approv(?:e|al|als)|status tracking|stages?)\b/i,
    ],
    detail:
      "Records move through defined stages, with an owner assigned at each stage and the current status visible to everyone.",
    need: "Know what stage a request is at and who owns it next",
    internal: true,
    metric: { metric: "Time a record spends waiting", detail: "Average time a request waits between stages before the next action." },
  },
  {
    id: "reviews",
    name: "Reviews & ratings",
    patterns: [/\b(reviews?|ratings?|testimonials?|feedback)\b/i],
    detail:
      "Customers can leave a rating and review after an interaction, and staff can moderate responses.",
    need: "See what other customers thought",
  },
  {
    id: "intake",
    name: "Forms & intake",
    patterns: [
      /\b(forms?|application forms?|applications|intake|questionnaire|survey|submissions?|apply online|enquiry form|inquiry form)\b/i,
    ],
    detail:
      "A structured form captures requests with required fields and validation, and submissions are stored for review.",
    need: "Submit their details once, correctly",
  },
  {
    id: "matching",
    name: "Matching & recommendations",
    patterns: [
      /\b(match(?:ing)?|recommend(?:ation|ations|ed)?|suggest(?:ion|ions)?|connect (?:buyers|people|users|customers))\b/i,
    ],
    detail:
      "The system suggests relevant matches based on stated preferences, with the criteria visible to users.",
    need: "Be shown options that fit what they asked for",
  },
  {
    id: "realtime",
    name: "Live updates",
    patterns: [
      /\b(real[- ]?time|live (?:updates?|chat|tracking|status|map)|instant(?:ly)? updates?|see (?:updates|changes) instantly)\b/i,
    ],
    detail:
      "Changes made by one user appear for others within seconds without a manual refresh.",
    need: "See the latest status without refreshing",
  },
  {
    id: "video",
    name: "Voice & video calls",
    patterns: [/\b(video calls?|voice calls?|video chats?|conferenc(?:e|ing)|webinars?)\b/i],
    detail: "Users can start or join scheduled voice or video calls from inside the product.",
    need: "Talk face to face without switching tools",
  },
  {
    id: "data-exchange",
    name: "Import & export",
    patterns: [/\b(import(s|ing)?|export(s|ing)?|csv|bulk upload|download (?:data|reports?))\b/i],
    detail:
      "Records can be imported from CSV and exported back out for backup or reporting.",
    need: "Keep using spreadsheets when they need to",
  },
];

/** Feature ids that are safe to offer as options when the request gives no hint of them. */
const CONTEXT_FEATURE_IDS = [
  "accounts",
  "search",
  "notifications",
  "dashboard",
  "uploads",
  "admin",
  "messaging",
  "reviews",
  "workflow",
  "intake",
  "content",
  "data-exchange",
  "realtime",
];

function contextualFeatureIds(input: string): string[] {
  const ids = [...CONTEXT_FEATURE_IDS];
  const add = (id: string) => {
    if (!ids.includes(id)) ids.push(id);
  };
  if (/\b(pay|price|sell|revenue|invoice|money|checkout|order|shop|store|product)\b/i.test(input)) add("payments");
  if (/\b(appointment|book|schedul|reserv|slot|calendar|visit)\b/i.test(input)) add("booking");
  if (/\b(order|cart|basket|deliver|pickup|takeaway)\b/i.test(input)) add("ordering");
  if (/\b(stock|inventory|warehouse)\b/i.test(input)) add("inventory");
  if (/\b(product|catalog|menu|listing|service)\b/i.test(input)) add("catalog");
  if (/\b(map|address|location|route|driver|vehicle)\b/i.test(input)) add("maps");
  if (/\b(match|recommend|suggest|connect people)\b/i.test(input)) add("matching");
  return ids;
}

function featureOptions(ctx: QuestionContext) {
  return contextualFeatureIds(ctx.input)
    .filter((id) => !ctx.featureIds.has(id))
    .map((id) => features.find((feature) => feature.id === id))
    .filter((feature): feature is DomainFeature => Boolean(feature))
    .slice(0, 10)
    .map((feature) => ({ value: feature.id, label: feature.name }));
}

export const OUTCOME_OPTIONS = [
  { value: "save-time", label: "Save time on manual work", hint: "Fewer repeat steps and less admin" },
  { value: "reduce-errors", label: "Reduce errors and rework", hint: "Fewer mistakes and corrections" },
  { value: "centralise", label: "Give the team one place to work", hint: "Replace scattered tools and notes" },
  { value: "reach", label: "Reach more people", hint: "A channel or service that does not exist today" },
  { value: "visibility", label: "See status at a glance", hint: "Less chasing for updates" },
  { value: "replace-tool", label: "Replace an outdated tool", hint: "Retire something that no longer fits" },
];

export const OUTCOME_DEFINITIONS: Record<string, { summary: string; measures: string[] }> = {
  "save-time": {
    summary: "Less time spent on manual admin work.",
    measures: ["Hours saved per week on manual steps", "Manual steps removed from the current process"],
  },
  "reduce-errors": {
    summary: "Fewer mistakes and less rework in day-to-day operations.",
    measures: ["Error or rework rate in the current process", "Time spent correcting mistakes each week"],
  },
  centralise: {
    summary: "The team works from one shared place instead of scattered tools.",
    measures: ["Share of records kept in the new system", "Time to find the current status of a record"],
  },
  reach: {
    summary: "More people can access the service through a channel that did not exist before.",
    measures: ["New users or enquiries per month", "Share of requests arriving through the new channel"],
  },
  visibility: {
    summary: "Staff and users can see current status without asking for updates.",
    measures: ["Time to find the current status of a record", "Status-related questions received per week"],
  },
  "replace-tool": {
    summary: "An outdated tool is retired without losing data or workflow.",
    measures: ["Users moved off the old tool", "Tasks completed in the new system without falling back"],
  },
};

const QUALITY_OPTIONS = [
  { value: "fast", label: "Fast on mobile networks", hint: "Core screens usable within about 2.5 seconds on 4G" },
  { value: "scale", label: "Ready to grow", hint: "Handles growing traffic without a rebuild" },
  { value: "security", label: "Strong security and privacy", hint: "Server-side access checks and data protection" },
  { value: "accessibility", label: "Accessible to WCAG 2.1 AA", hint: "Keyboard and screen-reader friendly" },
  { value: "realtime", label: "Real-time updates", hint: "Changes appear without a refresh" },
  { value: "offline", label: "Works on poor connections", hint: "Tolerates slow or dropped networks" },
  { value: "uptime", label: "High availability", hint: "Dependable during operating hours" },
];

const QUALITY_DEFINITIONS: Record<string, { title: string; detail: string }> = {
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

function integrationOptions(ctx: QuestionContext) {
  const options = [
    { value: "email-sms", label: "Email or SMS sending", hint: "Confirmations, reminders, account messages" },
    { value: "spreadsheets", label: "Spreadsheets or CSV files", hint: "Import or export with Excel or Google Sheets" },
    { value: "existing-system", label: "An existing system or database", hint: "Something the business already runs on" },
    { value: "maps", label: "Maps and location services", hint: "Addresses, routes, distance" },
    { value: "calendar", label: "Calendar sync", hint: "Google or Outlook calendars" },
  ];
  if (/\b(pay|payment|stripe|paypal|checkout|invoice)\b/i.test(ctx.input)) {
    options.unshift({ value: "payment-provider", label: "Payments provider", hint: "For example Stripe or PayPal" });
  }
  options.push({ value: "none", label: "None — standalone", hint: "No connections in the first release" });
  return options;
}

const GENERAL_AUDIENCE_OPTIONS = [
  { value: "customers", label: "Customers or clients", hint: "People who buy from or book with you" },
  { value: "staff", label: "Internal staff", hint: "Your team, using it to run the work" },
  { value: "both", label: "Customers and staff", hint: "A public side and a staff side" },
  { value: "public", label: "General public", hint: "Anyone, with no existing relationship" },
  { value: "members", label: "Members or subscribers", hint: "People with an ongoing membership" },
];

export const generalDomain: DomainDefinition = {
  id: "general",
  label: "General project",
  summary:
    "A project that does not fall into a recognised domain; features are taken only from what the request states.",
  signals: [],
  features,
  nfrs: [
    {
      id: "performance",
      title: "Performance baseline",
      detail: "Primary screens become usable within about 2.5 seconds on a mid-range phone over 4G.",
    },
    {
      id: "accessibility",
      title: "Accessibility baseline",
      detail: "Meets WCAG 2.1 AA: keyboard operable, labelled controls, visible focus states, and sufficient colour contrast.",
    },
    {
      id: "security",
      title: "Security & privacy baseline",
      detail: "Access is checked on the server, personal data is encrypted in transit, and only the data actually needed is collected.",
    },
    {
      id: "responsive",
      title: "Responsive layout",
      detail: "Layouts work from 360px phones up to desktop screens without horizontal scrolling or zooming.",
    },
  ],
  metrics: [
    {
      id: "core-tasks",
      metric: "Core tasks completed in the system",
      detail: "Number of the main task completed successfully each week, compared with the current process.",
    },
    {
      id: "time-saved",
      metric: "Time saved per user per week",
      detail: "Minutes saved on the process the project replaces, measured with a short survey or time log.",
    },
  ],
  constraints: [
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target launch date.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget range.",
    },
    {
      label: "Team & capacity",
      kind: "team",
      missing: "Not specified — confirm who will build and maintain it.",
    },
    {
      label: "Technology",
      kind: "tech",
      missing: "Not specified — confirm any existing stack or tools it must fit.",
    },
    {
      label: "Compliance",
      kind: "compliance",
      missing: "Not specified — confirm any legal or industry obligations.",
    },
  ],
  defaultAudience: {
    name: "Primary users — to be confirmed",
    description: "No specific audience was named in the request or the answers.",
    needs: ["Complete the main task the product is built for"],
  },
  audienceOptions: GENERAL_AUDIENCE_OPTIONS,
  audienceProfiles: {
    customers: {
      name: "Customers or clients",
      description: "External people who use the product to buy, book, or get service from you.",
    },
    staff: {
      name: "Internal staff",
      description: "Team members who run day-to-day work inside the product.",
    },
    both: {
      name: "Customers and staff",
      description: "A public side for customers and a protected workspace for staff.",
    },
    public: {
      name: "General public",
      description: "Anyone who visits, without a pre-existing relationship with the business.",
    },
    members: {
      name: "Members or subscribers",
      description: "People with an ongoing membership or subscription.",
    },
  },
  answers: {
    features: {
      features: Object.fromEntries(
        features.map((feature) => [
          feature.id,
          {
            title: feature.name,
            detail: typeof feature.detail === "string" ? feature.detail : "",
            need: feature.need,
            metric: feature.metric,
            priority: "Must have" as const,
          },
        ]),
      ),
    },
    users: {
      audience: {
        customers: { name: "Customers or clients", description: "External people who use the product to buy, book, or get service from you." },
        staff: { name: "Internal staff", description: "Team members who run day-to-day work inside the product." },
        both: { name: "Customers and staff", description: "A public side for customers and a protected workspace for staff." },
        public: { name: "General public", description: "Anyone who visits, without a pre-existing relationship with the business." },
        members: { name: "Members or subscribers", description: "People with an ongoing membership or subscription." },
      },
    },
    nfrs: {
      quality: Object.fromEntries(
        Object.entries(QUALITY_DEFINITIONS).map(([key, value]) => [key, { title: value.title, detail: value.detail }]),
      ),
    },
    integrations: {
      integrations: {
        "email-sms": {
          name: "Email or SMS delivery",
          detail: "An email or SMS provider for confirmations, reminders, and account messages.",
        },
        spreadsheets: {
          name: "Spreadsheet import/export",
          detail: "Records imported from or exported to Excel, Google Sheets, or CSV.",
        },
        "existing-system": {
          name: "Existing system or database",
          detail: "Exchange data with the existing system through a documented, secure connection; confirm which records move and how often.",
        },
        maps: {
          name: "Maps and location services",
          detail: "Address lookup, distance, and map display through a mapping provider.",
        },
        calendar: {
          name: "Calendar sync",
          detail: "Appointments appear in and respect the connected Google or Outlook calendar.",
        },
        "payment-provider": {
          name: "Payments provider",
          detail: "A hosted payment provider such as Stripe or PayPal handles payment details and confirms payment status.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
      quality: ["not-sure"],
    },
  },
  problem: (ctx) =>
    `The request describes ${ctx.featureNames.length > 0 ? `a need for ${ctx.featureNames.map((name) => name.toLowerCase()).join(", ")}` : "a project"}, but the specific pain behind it is not stated explicitly.`,
  outcome: (ctx) =>
    ctx.featureNames.length > 0
      ? `Users can ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")} through one system.`
      : "The project delivers the capabilities described in the request through one system.",
  title: ({ input, features: detected, platform }) => {
    const MINOR_WORDS = /^(and|or|of|for|the|to|in|on|with|a|an)$/i;
    const titleWord = (value: string) =>
      value
        .split(/\s+/)
        .map((word) => (MINOR_WORDS.test(word) ? word.toLowerCase() : word.charAt(0).toUpperCase() + word.slice(1)))
        .join(" ");
    const subjectMatch = input.match(
      /\b(?:for|of)\s+(?:their|our|my|the|a|an)?\s*([A-Za-z][A-Za-z' -]{2,32}?)(?=\s+(?:that|which|where|who|to|so|on|in|with)\b|[.,;!?]|$)/i,
    );
    const rawSubject = subjectMatch?.[1]?.trim();
    const subject =
      rawSubject &&
      rawSubject.split(/\s+/).every((word) => word.length > 2) &&
      !/^(?:this|that|which|our|my|the|a|an)$/i.test(rawSubject)
        ? titleWord(rawSubject)
        : null;
    const topFeature = detected[0]?.name;
    const featureWord = topFeature ? titleWord(topFeature.split(" & ")[0]) : null;
    if (subject && featureWord) return `${subject} ${featureWord} System`;
    if (subject) return `${subject} Project`;
    if (featureWord) return `${featureWord} ${titleWord(platform.id !== "unknown" ? platform.noun : "project")}`;
    return "Project Brief";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} as described in the request.`
          : "A responsive web application is proposed; confirm the platform.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Application stack",
      value: "A Next.js web application with a relational database is suggested where no existing stack is specified.",
      source: "assumed",
    },
    {
      label: "Data storage",
      value: "A relational database with encrypted backups for the records described in the brief.",
      source: "assumed",
    },
    {
      label: "Hosting",
      value: "A managed hosting platform with preview and production environments.",
      source: "assumed",
    },
  ],
  openQuestions: {
    problem: ["What is the specific problem this project should solve?"],
    users: ["Who is the main group of people this is for?"],
    functional: ["Which capabilities must the first release include?"],
    nonFunctional: ["Which quality attributes are non-negotiable for launch?"],
    platform: ["What kind of product should this be — web, mobile, internal tool, or something else?"],
    constraints: ["What are the fixed constraints — deadline, budget, team, or technology?"],
    integrations: ["Does it need to connect to any existing tools, payments, or data?"],
    metrics: ["How will you judge whether the first release succeeded?"],
    outcomes: ["What should be different for users once the project is live?"],
  },
  questions: [
    {
      id: "q-general-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 100,
      kind: "text",
      prompt: "What problem should this project solve?",
      help: "One or two sentences about how people cope today and where it breaks down.",
      placeholder: "e.g. Clients call to book appointments, the phone goes unanswered, and double-bookings happen most weeks.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
    {
      id: "q-general-audience",
      field: "audience",
      dimension: "users",
      order: 20,
      priority: 95,
      kind: "single",
      prompt: "Who is the main group of people this is for?",
      help: "Pick the closest group. Choose 'Something else' to describe them in your own words.",
      options: GENERAL_AUDIENCE_OPTIONS,
      allowOther: true,
      otherLabel: "A different group",
      when: (ctx) => ctx.finding("users").status !== "found",
    },
    {
      id: "q-general-features",
      field: "features",
      dimension: "functional",
      order: 30,
      priority: 92,
      kind: "multi",
      prompt: "Which capabilities belong in the first version?",
      help: "Select all that apply. Options are limited to capabilities that fit your request.",
      options: [],
      allowOther: true,
      otherLabel: "Another capability",
      when: (ctx) => ctx.analysis.features.length < 2,
      build: (ctx) => ({ options: featureOptions(ctx) }),
    },
    {
      id: "q-general-outcomes",
      field: "outcomes",
      dimension: "outcomes",
      order: 70,
      priority: 85,
      kind: "single",
      prompt: "How will you know the first release worked?",
      help: "Choose the outcome that matters most. Use 'Something else' to give a concrete target.",
      options: OUTCOME_OPTIONS,
      allowOther: true,
      otherLabel: "A different outcome or target",
      when: (ctx) => ctx.finding("outcomes").status !== "found",
    },
    {
      id: "q-general-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 82,
      kind: "multi",
      prompt: "Does the first version need to connect to anything?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [],
      allowOther: true,
      otherLabel: "Something else",
      when: (ctx) => ctx.finding("integrations").status !== "found",
      build: (ctx) => ({ options: integrationOptions(ctx) }),
    },
    {
      id: "q-general-quality",
      field: "quality",
      dimension: "nonFunctional",
      order: 50,
      priority: 80,
      kind: "multi",
      prompt: "Which quality attributes matter most for launch?",
      help: "Select any that apply. Leave blank to accept the baseline standards.",
      options: QUALITY_OPTIONS,
    },
    {
      id: "q-general-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 78,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Deadline, budget, team size, existing technology, or compliance. One line is enough.",
      placeholder: "e.g. Launch before April, budget around $8k, must run on our existing website",
      maxLength: 600,
    },
  ],
  extractEntities: () => ({}),
};

export { contextualFeatureIds };

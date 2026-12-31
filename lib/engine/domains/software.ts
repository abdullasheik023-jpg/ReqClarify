import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "issue-tracking",
    name: "Issue & task tracking",
    patterns: [
      /\b(issue tracking|issue tracker|issues?|bugs?|bug tracking|tickets?|tasks?|backlog|roadmap|work items?)\b/i,
    ],
    detail:
      "Issues and tasks have a type, priority, owner, and status, and can be filtered by project, milestone, and assignee.",
    need: "See what work is open, who owns it, and what is blocked",
    metric: {
      metric: "Issues closed per sprint",
      detail: "Number of issues completed in each sprint or iteration.",
    },
  },
  {
    id: "sprints",
    name: "Sprint & board planning",
    patterns: [
      /\b(sprints?|scrum|kanban|story points?|velocity|sprint planning|task boards?|boards?)\b/i,
    ],
    detail:
      "Work can be planned into sprints or shown on a board with status columns, WIP limits, and story point totals.",
    need: "Plan work and see progress across the team",
    metric: {
      metric: "Sprint commitment accuracy",
      detail: "Share of committed story points completed within the sprint.",
    },
  },
  {
    id: "code-review",
    name: "Code review workflow",
    patterns: [
      /\b(code reviews?|pull requests?|merge requests?|review(?:s|ing)? code|approval workflow|reviewers?)\b/i,
    ],
    detail:
      "Pull or merge requests are shown with their review status, reviewers, and age so nothing waits unnoticed.",
    need: "Keep reviews moving and spot requests waiting too long",
    metric: {
      metric: "Time spent in code review",
      detail: "Average time between a review request and its first review or approval.",
    },
  },
  {
    id: "repositories",
    name: "Repository view",
    patterns: [
      /\b(repositories|repos?|git(?:hub|lab)?|source control|branches?|commits?)\b/i,
    ],
    detail:
      "Repositories, branches, and recent commits are linked to issues so the team can see what changed for each piece of work.",
    need: "See code changes linked to the work they belong to",
  },
  {
    id: "ci-cd",
    name: "CI/CD pipeline visibility",
    patterns: [
      /\b(ci\/cd|continuous integration|continuous delivery|pipelines?|builds?|deploys?|deployments?|release automation)\b/i,
    ],
    detail:
      "Build and deployment status from the CI/CD pipeline is shown per branch and environment, with failures highlighted.",
    need: "See whether a build or deployment is healthy",
    metric: {
      metric: "Deployment frequency",
      detail: "Number of successful deployments to production per week.",
    },
  },
  {
    id: "releases",
    name: "Release management",
    patterns: [/\b(releases?|versioning|changelog|release notes?|milestones?)\b/i],
    detail:
      "Releases list the issues they include, their current stage, and the date they shipped, with a generated changelog.",
    need: "Know what is in each release and when it shipped",
    metric: {
      metric: "Change failure rate",
      detail: "Share of releases that cause a rollback, hotfix, or incident.",
    },
  },
  {
    id: "docs",
    name: "Documentation & knowledge base",
    patterns: [/\b(documentation|docs|wiki|knowledge base|runbooks?|how-to guides?)\b/i],
    detail:
      "Technical documentation lives alongside the work and can be searched and updated by the team without a separate tool.",
    need: "Find runbooks and decisions without asking around",
  },
  {
    id: "testing",
    name: "Testing & QA tracking",
    patterns: [
      /\b(test(?:s|ing) automation|test cases?|qa|quality assurance|test coverage|regression tests?)\b/i,
    ],
    detail:
      "Test runs and QA results are linked to issues and releases, with failures and coverage visible before sign-off.",
    need: "See test results before a release ships",
    metric: {
      metric: "Defects caught before release",
      detail: "Share of defects found in testing rather than after release.",
    },
  },
  {
    id: "team-access",
    name: "Team accounts & permissions",
    patterns: [
      /\b(roles?|permissions?|accounts?|log ?in|sign ?in|team members?|contributors?|access control|sso)\b/i,
    ],
    detail:
      "Team members sign in with role-based access, and sensitive actions such as merging or deploying are limited to the right roles.",
    need: "Give each role the right level of access",
  },
  {
    id: "notifications",
    name: "Developer notifications",
    patterns: [
      /\b(notifications?|alerts?|reminders?|stand[- ]?ups?|digest|chat updates?|slack|teams)\b/i,
    ],
    detail:
      "Developers can choose which events notify them — review requests, failed builds, mentions — through in-app, email, or chat.",
    need: "Be alerted only to the events that need them",
  },
  {
    id: "reporting",
    name: "Engineering metrics & reporting",
    patterns: [
      /\b(reports?|reporting|analytics|dashboards?|metrics|velocity charts?|cycle time|lead time)\b/i,
    ],
    detail:
      "A dashboard shows delivery metrics such as lead time, cycle time, and review time by team and period.",
    need: "See delivery flow and bottlenecks with data",
    internal: true,
    metric: {
      metric: "Lead time from issue to release",
      detail: "Median time from an issue being created to its first release in production.",
    },
  },
  {
    id: "api",
    name: "API & webhooks",
    patterns: [/\b(api|webhooks?|integrations?|automation hooks?)\b/i],
    detail:
      "A documented API and webhooks let the team's scripts and other tools read and update records securely.",
    need: "Connect internal scripts and tools without manual exports",
  },
];

export const softwareDomain: DomainDefinition = {
  id: "software",
  label: "Software development",
  summary:
    "Tools that help engineering teams plan work, review code, and ship releases.",
  signals: [
    { pattern: /\b(software development|software engineering|engineering team|dev team|development team|development workflow)\b/i, weight: 6, label: "software development" },
    { pattern: /\b(developers?|software engineers?|programmers?|devops|sre)\b/i, weight: 3.5, label: "developers" },
    { pattern: /\b(code reviews?|pull requests?|merge requests?|git(?:hub|lab)?|repositories|source control|commits?)\b/i, weight: 3.5, label: "code hosting" },
    { pattern: /\b(ci\/cd|continuous integration|continuous delivery|deployment pipeline|deployments?|build pipelines?)\b/i, weight: 4, label: "CI/CD" },
    { pattern: /\b(issue tracker|bug tracking|bug tracker|sprints?|scrum|kanban|backlog|story points?)\b/i, weight: 3, label: "issue tracking" },
    { pattern: /\b(microservices?|devops|release management|api gateway|codebase)\b/i, weight: 2.5, label: "software architecture" },
  ],
  features,
  nfrs: [
    {
      id: "sync-reliability",
      title: "Reliable tool sync",
      detail:
        "Webhooks and background sync are retried safely, duplicate events are ignored using stable identifiers, and the last successful sync time is visible.",
    },
    {
      id: "access-audit",
      title: "Access control & audit trail",
      detail:
        "Role-based access is checked on the server for every action, and sensitive actions such as closing releases or changing settings are logged.",
    },
    {
      id: "large-repo-performance",
      title: "Performance at scale",
      detail:
        "Lists and search stay responsive with tens of thousands of issues and commits, using pagination and indexed queries.",
    },
    {
      id: "uptime-windows",
      title: "Availability during working hours",
      detail:
        "The tool is dependable during the team's working hours, with graceful degradation if a connected tool is unavailable.",
    },
    {
      id: "secrets",
      title: "Secure credential handling",
      detail:
        "Tokens for GitHub, CI, and chat are stored encrypted or issued as short-lived tokens, never exposed to the browser, and can be revoked.",
    },
  ],
  metrics: [
    {
      id: "lead-time",
      metric: "Lead time from issue to release",
      detail: "Median time from an issue being created to its first release in production.",
    },
    {
      id: "deploy-frequency",
      metric: "Deployment frequency",
      detail: "Number of successful deployments to production per week.",
    },
    {
      id: "change-failure",
      metric: "Change failure rate",
      detail: "Share of releases that cause a rollback, hotfix, or incident.",
    },
    {
      id: "review-time",
      metric: "Time spent in code review",
      detail: "Average time between a review request and its first review or approval.",
    },
  ],
  constraints: [
    {
      label: "Tooling & integrations",
      kind: "tech",
      missing:
        "Not specified — confirm which source control, CI, issue tracking, and chat tools the team already uses.",
    },
    {
      label: "Security & access",
      kind: "compliance",
      missing:
        "Not specified — confirm access-control expectations, audit requirements, and whether single sign-on is required.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development and hosting.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target rollout date.",
    },
  ],
  defaultAudience: {
    name: "Software development teams",
    description:
      "Developers, tech leads, and QA engineers who plan work, review changes, and ship releases.",
    needs: [
      "See what work is open and what is blocking delivery",
      "Keep code reviews and releases moving",
      "Spot delivery bottlenecks without chasing updates",
    ],
  },
  audienceOptions: [
    { value: "developers", label: "Software developers", hint: "People writing and reviewing code" },
    { value: "tech-leads", label: "Engineering managers and tech leads", hint: "People planning and tracking delivery" },
    { value: "qa", label: "QA and test engineers", hint: "People testing changes before release" },
    { value: "devops", label: "DevOps and release engineers", hint: "People running builds and deployments" },
    { value: "product", label: "Product managers", hint: "People prioritising work and tracking progress" },
  ],
  audienceProfiles: {
    developers: {
      name: "Software developers",
      description: "People writing and reviewing code who need clear tasks and fast feedback.",
    },
    "tech-leads": {
      name: "Engineering managers and tech leads",
      description: "People planning work and tracking delivery across the team.",
    },
    qa: {
      name: "QA and test engineers",
      description: "People testing changes and tracking defects before release.",
    },
    devops: {
      name: "DevOps and release engineers",
      description: "People running builds, deployments, and release pipelines.",
    },
    product: {
      name: "Product managers",
      description: "People prioritising work and reporting progress to stakeholders.",
    },
  },
  answers: {
    features: {
      features: {
        "issue-tracking": {
          title: "Issue & task tracking",
          detail: "Issues and tasks have a type, priority, owner, and status, and can be filtered by project and assignee.",
          need: "See what work is open and who owns it",
          metric: { metric: "Issues closed per sprint", detail: "Number of issues completed in each sprint or iteration." },
        },
        "sprint-boards": {
          title: "Sprint boards & planning",
          detail: "Work is planned into sprints or shown on a board with status columns, WIP limits, and story point totals.",
          need: "Plan work and see progress across the team",
          metric: { metric: "Sprint commitment accuracy", detail: "Share of committed story points completed within the sprint." },
        },
        "code-review": {
          title: "Code review tracking",
          detail: "Pull requests are shown with review status, reviewers, and age so nothing waits unnoticed.",
          need: "Keep reviews moving",
          metric: { metric: "Time spent in code review", detail: "Average time between a review request and its first review." },
        },
        "ci-cd": {
          title: "CI/CD pipeline visibility",
          detail: "Build and deployment status is shown per branch and environment, with failures highlighted.",
          need: "See whether a build or deployment is healthy",
          metric: { metric: "Deployment frequency", detail: "Number of successful deployments to production per week." },
        },
        "release-management": {
          title: "Release management",
          detail: "Releases list the issues they include, their stage, and the date they shipped, with a generated changelog.",
          need: "Know what is in each release",
          metric: { metric: "Change failure rate", detail: "Share of releases that cause a rollback, hotfix, or incident." },
        },
        docs: {
          title: "Documentation & knowledge base",
          detail: "Technical docs and runbooks live alongside the work and can be searched and updated by the team.",
          need: "Find runbooks and decisions without asking around",
        },
      },
      workflow: {
        scrum: {
          title: "Sprint planning & boards",
          detail: "Work is planned into sprints with story points, a board, and a sprint report.",
          need: "Plan each sprint and see progress",
          metric: { metric: "Sprint commitment accuracy", detail: "Share of committed story points completed within the sprint." },
        },
        kanban: {
          title: "Kanban board with WIP limits",
          detail: "Work flows through status columns with work-in-progress limits and cycle-time tracking.",
          need: "Limit work in progress and spot bottlenecks",
        },
        trunk: {
          title: "Continuous delivery workflow",
          detail: "Small changes flow from branch to production with pipeline status and deployment history visible.",
          need: "See each change through to production",
        },
        "ad-hoc": {
          title: "Flexible task board",
          detail: "Tasks can be organised in a simple board without enforcing a specific methodology.",
          need: "Track work without a rigid process",
        },
      },
    },
    users: {
      users: {
        developers: {
          name: "Software developers",
          description: "People writing and reviewing code who need clear tasks and fast feedback.",
          needs: ["See assigned work and review requests", "Find the issue behind any change"],
        },
        "tech-leads": {
          name: "Engineering managers and tech leads",
          description: "People planning work and tracking delivery across the team.",
          needs: ["Plan sprints and balance workload", "See progress and blockers across projects"],
        },
        qa: {
          name: "QA and test engineers",
          description: "People testing changes and tracking defects before release.",
          needs: ["Track defects through to verification", "See what is ready for testing"],
        },
        devops: {
          name: "DevOps and release engineers",
          description: "People running builds, deployments, and release pipelines.",
          needs: ["Monitor pipeline health", "Know what is going into each release"],
        },
        product: {
          name: "Product managers",
          description: "People prioritising work and reporting progress to stakeholders.",
          needs: ["Prioritise the backlog", "See what shipped and when"],
        },
      },
    },
    integrations: {
      integrations: {
        github: {
          name: "GitHub or GitLab",
          detail: "Repositories, branches, commits, and pull requests synced through webhooks or an app installation.",
        },
        "ci-server": {
          name: "CI server",
          detail: "Build and deployment status read from the existing CI service through its API or webhooks.",
        },
        "issue-tracker": {
          name: "Existing issue tracker",
          detail: "Issues imported or synced with the tracker the team already uses; confirm the direction of sync.",
        },
        chat: {
          name: "Chat (Slack or Teams)",
          detail: "Review requests, failed builds, and release notices posted to the team's chat channels.",
        },
        docs: {
          name: "Docs or wiki",
          detail: "Links and search across the team's existing documentation or wiki.",
        },
      },
    },
    nfrs: {
      quality: {
        "fast-search": {
          title: "Fast search across issues and code",
          detail: "Search results return within a second for common queries across issues, pull requests, and documentation.",
        },
        "reliable-sync": {
          title: "Reliable tool sync",
          detail: "Webhooks and background sync are retried safely, duplicate events are ignored, and the last sync time is visible.",
        },
        "access-control": {
          title: "Role-based access control",
          detail: "Access is checked on the server for every action, and sensitive actions are limited to the right roles.",
        },
        "audit-trail": {
          title: "Audit trail",
          detail: "Changes to issues, releases, and settings are logged with the user and time.",
        },
        uptime: {
          title: "Uptime during working hours",
          detail: "The tool is dependable during the team's working hours, with graceful degradation if a connected tool is unavailable.",
        },
      },
    },
    technology: {},
    ignored: {
      workflow: [],
      integrations: ["none"],
      quality: ["not-sure"],
    },
  },
  problem: () =>
    "Work is tracked across boards, chat, and code hosting, so status is hard to see and handoffs between development, review, and release slow the team down.",
  outcome: () =>
    "The team can plan work, follow code review and releases, and see delivery status in one place.",
  title: ({ input }) => {
    if (/\b(issue track|bug track|ticket system)\b/i.test(input)) return "Software Issue Tracking Platform";
    if (/\b(ci\/cd|deployment|deploy|release)\b/i.test(input)) return "Release & Deployment Management Platform";
    if (/\b(code review|pull request|merge request)\b/i.test(input)) return "Code Review & Delivery Platform";
    return "Software Development Management Platform";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for the engineering team, connected to existing developer tools.`
          : "A web application for the engineering team, connected to existing developer tools.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Repository hosting",
      value: "GitHub or GitLab as the source of truth, connected through an app installation or webhooks.",
      source: "assumed",
    },
    {
      label: "Application stack",
      value: "A server-rendered web application with a relational database and background jobs for sync and notifications.",
      source: "assumed",
    },
    {
      label: "CI/CD",
      value: "Pipeline status read from the existing CI server through its API; deployment secrets stay in the CI system.",
      source: "assumed",
    },
    {
      label: "Authentication",
      value: "Team accounts with role-based access, and single sign-on where the organisation already uses it.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: [
      "Which developer tools must be supported at launch, and are there security or single sign-on requirements?",
    ],
    platform: [
      "Which source control, CI, and chat tools does the team use today, and which must be connected first?",
    ],
    integrations: [
      "Which tools must be connected for the first release — GitHub or GitLab, CI, issue tracker, chat, or docs?",
    ],
    metrics: [
      "Which delivery measures matter most — lead time, deployment frequency, review time, or change failure rate?",
    ],
    nonFunctional: [
      "How many repositories and issues are there, and how fast must search and sync be?",
    ],
    problem: ["Does the inferred problem statement match where delivery slows down for your team?"],
    users: ["Who will use the tool — developers, leads, QA, DevOps, or product managers?"],
  },
  questions: [
    {
      id: "q-sd-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 94,
      kind: "multi",
      prompt: "Who will use the tool?",
      help: "Select every group that needs access, or describe another group.",
      options: [
        { value: "developers", label: "Software developers", hint: "Write and review code" },
        { value: "tech-leads", label: "Engineering managers and tech leads", hint: "Plan work and track delivery" },
        { value: "qa", label: "QA and test engineers", hint: "Test changes and track defects" },
        { value: "devops", label: "DevOps and release engineers", hint: "Run builds and deployments" },
        { value: "product", label: "Product managers", hint: "Prioritise work and report progress" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-sd-features",
      field: "features",
      dimension: "functional",
      order: 30,
      priority: 92,
      kind: "multi",
      prompt: "Which development workflows belong in the first release?",
      help: "Select all that apply. Only selected workflows become requirements.",
      options: [
        { value: "issue-tracking", label: "Issue and task tracking", hint: "Types, owners, priority, and status" },
        { value: "sprint-boards", label: "Sprint boards and planning", hint: "Sprints, kanban, and story points" },
        { value: "code-review", label: "Code review tracking", hint: "Pull requests, reviewers, and waiting time" },
        { value: "ci-cd", label: "CI/CD pipeline visibility", hint: "Build and deployment status" },
        { value: "release-management", label: "Release management", hint: "Release contents, stage, and changelog" },
        { value: "docs", label: "Documentation and runbooks", hint: "Searchable technical docs" },
      ],
      allowOther: true,
      otherLabel: "Another workflow",
      when: (ctx) => ctx.analysis.features.length < 2,
    },
    {
      id: "q-sd-workflow",
      field: "workflow",
      dimension: "functional",
      order: 31,
      priority: 86,
      kind: "single",
      prompt: "How does the team plan and ship work today?",
      help: "Pick the closest match. This shapes boards, sprint features, and reporting.",
      options: [
        { value: "scrum", label: "Sprints (Scrum)", hint: "Time-boxed sprints and story points" },
        { value: "kanban", label: "Kanban flow", hint: "Continuous flow with WIP limits" },
        { value: "trunk", label: "Continuous delivery", hint: "Small changes shipped frequently" },
        { value: "ad-hoc", label: "Ad hoc or mixed", hint: "No fixed methodology yet" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      when: (ctx) => !ctx.featureIds.has("sprints"),
    },
    {
      id: "q-sd-quality",
      field: "quality",
      dimension: "nonFunctional",
      order: 50,
      priority: 84,
      kind: "multi",
      prompt: "What matters most for team adoption?",
      help: "Select any that apply. These become non-functional requirements.",
      options: [
        { value: "fast-search", label: "Fast search", hint: "Results in about a second across issues and code" },
        { value: "reliable-sync", label: "Reliable sync with developer tools", hint: "Retries and visible sync status" },
        { value: "access-control", label: "Role-based access control", hint: "Server-side checks on every action" },
        { value: "audit-trail", label: "Audit trail", hint: "Who changed what and when" },
        { value: "uptime", label: "Uptime during working hours", hint: "Dependable during the team's day" },
        { value: "not-sure", label: "Not sure yet", hint: "Use the standard baseline" },
      ],
      allowOther: true,
      otherLabel: "Another priority",
    },
    {
      id: "q-sd-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 88,
      kind: "multi",
      prompt: "Which developer tools must it connect to?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "github", label: "GitHub or GitLab", hint: "Repositories, commits, and pull requests" },
        { value: "ci-server", label: "CI server", hint: "Build and deployment status" },
        { value: "issue-tracker", label: "Existing issue tracker", hint: "Jira, Linear, or similar" },
        { value: "chat", label: "Chat (Slack or Teams)", hint: "Notifications and review reminders" },
        { value: "docs", label: "Docs or wiki", hint: "Existing technical documentation" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another tool",
    },
    {
      id: "q-sd-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Budget, rollout date, security rules, or tools that must be supported. One line is enough.",
      placeholder: "e.g. Must connect to GitHub and Jenkins, SSO required, pilot with 2 teams in 3 months",
      maxLength: 600,
    },
    {
      id: "q-sd-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the tool solve?",
      help: "One or two sentences about how the team works today and where delivery slows down.",
      placeholder: "e.g. Work is split between Jira, Slack, and GitHub, and release status is assembled by hand every week.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
  extractEntities: () => ({}),
};

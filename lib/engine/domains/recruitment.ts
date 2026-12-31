import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "job-postings",
    name: "Job postings",
    patterns: [/\b(post(?:ing)? jobs?|job (?:postings?|listings?|board|ads?|descriptions?)|vacanc(?:y|ies)|open roles?|hiring)\b/i],
    detail:
      "Employers publish job posts with title, description, requirements, location, and closing date, and can edit or unpublish them.",
    need: "Publish open roles in one place",
    metric: { metric: "Job posts published per month", detail: "Number of job posts published by employers each month." },
  },
  {
    id: "applications",
    name: "Applications & resumes",
    patterns: [/\b(appl(?:y|ies|ications?|icants?)|candidates?|resum(?:e|es)|cvs?\b|cover letters?)\b/i],
    detail:
      "Candidates apply to a job with their profile, resume, and cover note, and see the status of every application they submitted.",
    need: "Apply for a role and know where the application stands",
    metric: { metric: "Applications submitted per job post", detail: "Average number of completed applications per published job." },
  },
  {
    id: "applicant-tracking",
    name: "Applicant tracking pipeline",
    patterns: [/\b(track(?:ing)? applications?|applicant tracking|ats|pipeline|shortlist(?:ing|ed)?|screening|stages?|recruiters?)\b/i],
    detail:
      "Recruiters move each application through defined stages — applied, screening, interview, offer — and see the whole pipeline per job.",
    need: "See every applicant and what stage they are at",
    internal: false,
    metric: { metric: "Applications reviewed within a week", detail: "Share of applications that receive a decision within seven days." },
  },
  {
    id: "interviews",
    name: "Interview scheduling",
    patterns: [/\b(interviews?|interview scheduling|schedule interviews?|slots?|panel)\b/i],
    detail:
      "Recruiters propose interview slots, candidates confirm one, and both sides receive the confirmed time and interviewer details.",
    need: "Book interviews without email back-and-forth",
  },
  {
    id: "search-matching",
    name: "Search & candidate matching",
    patterns: [/\b(search (?:jobs?|candidates?)|job search|filter (?:jobs?|candidates?)|matching|recommendations?|saved searches?|job alerts?)\b/i],
    detail:
      "Candidates search and filter jobs by role, location, and experience, and recruiters filter applicants by the skills in their resume.",
    need: "Find the right jobs or candidates quickly",
  },
  {
    id: "employer-profiles",
    name: "Employer profiles",
    patterns: [/\b(company profiles?|employer profiles?|company page|about the company|culture|employer branding)\b/i],
    detail: "Each employer has a profile with a description, location, and their open roles.",
    need: "Understand the company before applying",
  },
  {
    id: "status-notifications",
    name: "Application status notifications",
    patterns: [/\b(notif(?:y|ication|ications)|status updates?|application updates?|emails? to candidates?|reminders?)\b/i],
    detail: "Candidates receive an email or in-app update whenever their application moves to a new stage.",
    need: "Know what happened to an application",
  },
  {
    id: "recruiter-dashboard",
    name: "Recruiter dashboard & reports",
    patterns: [/\b(dashboards?|reports?|analytics|time to hire|pipeline report|metrics)\b/i],
    detail: "A dashboard shows open roles, applicant counts per stage, and time spent in each stage.",
    need: "See where hiring is stalled",
    internal: true,
  },
  {
    id: "offer-management",
    name: "Offer management",
    patterns: [/\b(offers?|offer letters?|hiring decisions?|salary|compensation)\b/i],
    detail: "Recruiters record a hiring decision and send an offer with the role, salary, and start date for the candidate to accept or decline.",
    need: "Send and track offers without email threads",
  },
];

export const recruitmentDomain: DomainDefinition = {
  id: "recruitment",
  label: "Recruitment & hiring",
  summary: "Platforms where employers post jobs, candidates apply, and recruiters manage the hiring pipeline.",
  signals: [
    { pattern: /\b(job recruitment|recruitment platform|recruitment|hiring platform|applicant tracking|job portal|job board|staffing)\b/i, weight: 9, label: "recruitment" },
    { pattern: /\b(candidates?|applicants?|resum(?:e|es)|cvs?|job (?:postings?|listings?|applications?|vacanc(?:y|ies))|vacanc(?:y|ies)|recruiters?|employers?)\b/i, weight: 4, label: "candidates and jobs" },
    { pattern: /\b(interviews?|shortlist(?:ing)?|screening|hiring|open roles?|apply for (?:a )?jobs?)\b/i, weight: 2.5, label: "hiring steps" },
    { pattern: /\b(jobs?|job (?:applications?|seekers?)|employment)\b/i, weight: 5, label: "jobs" },
  ],
  features,
  nfrs: [
    {
      id: "candidate-privacy",
      title: "Candidate data protection",
      detail:
        "Resumes and contact details are visible only to the recruiters of the job applied for, every access is checked on the server, and candidates can delete their data.",
    },
    {
      id: "document-handling",
      title: "Safe resume uploads",
      detail:
        "Uploaded resumes are limited by type and size, stored outside the web root, scanned before download, and served through short-lived authorised links.",
    },
    {
      id: "search-performance",
      title: "Fast job and applicant search",
      detail: "Job and applicant lists return within a second with tens of thousands of records, using indexed and paginated queries.",
    },
    {
      id: "fair-hiring",
      title: "Consistent, auditable screening",
      detail:
        "Stage changes and decisions are logged with the recruiter and time, and screening criteria are recorded so decisions can be reviewed.",
    },
  ],
  metrics: [
    { id: "time-to-shortlist", metric: "Time to shortlist", detail: "Average days from application received to shortlist decision." },
    { id: "application-volume", metric: "Applications per open role", detail: "Average number of complete applications per published job." },
    { id: "interview-attendance", metric: "Interview attendance rate", detail: "Share of scheduled interviews the candidate attends." },
    { id: "response-time", metric: "Applicant response time", detail: "Average time between an application and the first status update." },
  ],
  constraints: [
    {
      label: "Hiring policy & compliance",
      kind: "compliance",
      missing: "Not specified — confirm equal-opportunity, data-retention, or candidate-consent rules that apply.",
    },
    {
      label: "Volume",
      kind: "tech",
      missing: "Not specified — confirm expected number of jobs, applicants, and employers in the first year.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development, hosting, and email sending.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the launch date and pilot employers.",
    },
  ],
  defaultAudience: {
    name: "Candidates and recruiters",
    description: "People looking for work and the teams hiring them.",
    needs: ["Find roles that fit", "Apply and track applications", "Review applicants and move them through stages"],
  },
  audienceOptions: [
    { value: "candidates", label: "Job seekers and candidates", hint: "Search roles and apply" },
    { value: "recruiters", label: "Recruiters and HR staff", hint: "Review applicants and schedule interviews" },
    { value: "employers", label: "Employers and hiring managers", hint: "Publish roles and make decisions" },
    { value: "admins", label: "Platform administrators", hint: "Approve employers and moderate content" },
  ],
  audienceProfiles: {
    candidates: {
      name: "Job seekers and candidates",
      description: "People searching for roles and tracking their applications.",
      needs: ["Find relevant jobs", "Know the status of each application"],
    },
    recruiters: {
      name: "Recruiters and HR staff",
      description: "People screening applicants and moving them through hiring stages.",
      needs: ["See every applicant per role", "Schedule interviews quickly"],
    },
    employers: {
      name: "Employers and hiring managers",
      description: "People who publish roles and make the final hiring decision.",
      needs: ["Publish roles clearly", "See the pipeline and time to hire"],
    },
    admins: {
      name: "Platform administrators",
      description: "People approving employer accounts and moderating job posts.",
      needs: ["Approve employers", "Remove abusive or fake postings"],
    },
  },
  answers: {
    features: {
      hiring: {
        postings: {
          title: "Job postings",
          detail: "Employers publish job posts with title, description, requirements, location, and closing date.",
          need: "Publish open roles in one place",
          metric: { metric: "Job posts published per month", detail: "Number of job posts published by employers each month." },
        },
        applications: {
          title: "Applications & resumes",
          detail: "Candidates apply with their profile, resume, and cover note, and see the status of every application.",
          need: "Apply for a role and follow the application",
          metric: { metric: "Applications submitted per job post", detail: "Average number of completed applications per published job." },
        },
        screening: {
          title: "Applicant tracking & shortlisting",
          detail: "Recruiters move each application through defined stages and see the whole pipeline per job.",
          need: "See every applicant and their stage",
          metric: { metric: "Applications reviewed within a week", detail: "Share of applications that receive a decision within seven days." },
        },
        interviews: {
          title: "Interview scheduling",
          detail: "Recruiters propose slots, candidates confirm one, and both sides receive the confirmed time and interviewer details.",
          need: "Book interviews without email back-and-forth",
        },
        offers: {
          title: "Offer management",
          detail: "Recruiters record a hiring decision and send an offer the candidate can accept or decline.",
          need: "Send and track offers",
        },
      },
      matching: {
        "keyword-search": {
          title: "Keyword job search",
          detail: "Candidates search jobs by title, skill, and company, with results ranked by relevance.",
          need: "Find roles that match their skills",
        },
        filters: {
          title: "Filters by location and experience",
          detail: "Jobs and applicants can be filtered by location, experience, employment type, and remote work.",
          need: "Narrow the list to what fits",
        },
        alerts: {
          title: "Job alerts",
          detail: "Candidates save a search and receive new matching jobs by email.",
          need: "Be told when a matching job is posted",
        },
        "recommended-matches": {
          title: "Recommended matches",
          detail: "Jobs and candidates are suggested based on stated skills and past applications, with the reason shown.",
          need: "See relevant suggestions without searching",
        },
      },
      "interview-followup": {
        "self-scheduling": {
          title: "Candidate self-scheduling",
          detail: "Recruiters propose interview slots and candidates confirm one, with both sides notified.",
          need: "Book interviews without email back-and-forth",
        },
        "recruiter-books": {
          title: "Recruiter-booked interviews",
          detail: "Recruiters set the interview time and the candidate receives the details by email.",
          need: "Keep control of the interview schedule",
        },
        "calendar-sync": {
          title: "Calendar-synced interview slots",
          detail: "Only slots that are free in the interviewer's connected calendar are offered.",
          need: "Avoid double-booking interviewers",
        },
        "video-links": {
          title: "Automatic video meeting links",
          detail: "A video meeting link is created when an interview is confirmed and included in both invitations.",
          need: "Run remote interviews without extra tools",
        },
      },
      protections: {
        consent: {
          title: "Candidate consent",
          detail: "Candidates agree to their data being shared with an employer before the application is submitted, and the consent is recorded.",
        },
        retention: {
          title: "Data retention and deletion",
          detail: "Applications are kept for a defined period and candidates can delete their profile and resumes at any time.",
        },
        "anonymised-screening": {
          title: "Anonymised screening",
          detail: "Name, age, and photo can be hidden during screening so decisions depend on stated experience.",
        },
        "audit-log": {
          title: "Audit log of hiring decisions",
          detail: "Stage changes, rejections, and offers are logged with the recruiter and time so decisions can be reviewed.",
        },
        "not-sure": {
          title: "Standard data protection baseline",
          detail: "Baseline protection is applied: per-employer access control, encrypted storage, and password-protected accounts.",
        },
      },
    },
    users: {
      users: {
        candidates: {
          name: "Job seekers and candidates",
          description: "People searching for roles and tracking their applications.",
          needs: ["Find relevant jobs", "Know the status of each application"],
        },
        recruiters: {
          name: "Recruiters and HR staff",
          description: "People screening applicants and moving them through hiring stages.",
          needs: ["See every applicant per role", "Schedule interviews quickly"],
        },
        employers: {
          name: "Employers and hiring managers",
          description: "People who publish roles and make the final hiring decision.",
          needs: ["Publish roles clearly", "See the pipeline and time to hire"],
        },
        admins: {
          name: "Platform administrators",
          description: "People approving employer accounts and moderating job posts.",
          needs: ["Approve employers", "Remove fake or abusive postings"],
        },
      },
    },
    integrations: {
      integrations: {
        email: {
          name: "Email delivery",
          detail: "An email provider sends application confirmations, status updates, and interview invitations.",
        },
        calendar: {
          name: "Calendar sync",
          detail: "Confirmed interviews appear in the interviewer's Google or Outlook calendar.",
        },
        "job-boards": {
          name: "External job boards",
          detail: "Published jobs are syndicated to external job boards and applications are collected back into the platform.",
        },
        linkedin: {
          name: "LinkedIn profile import",
          detail: "Candidates import their LinkedIn profile to prefill education and experience.",
        },
        "resume-parsing": {
          name: "Resume parsing",
          detail: "Uploaded resumes are parsed into structured fields such as skills and experience for screening.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
      protections: ["not-sure"],
      hiring: ["not-decided"],
    },
  },
  problem: (ctx) =>
    `Applications arrive by email and are tracked in spreadsheets, so candidates never learn where they stand and recruiters lose track of who is at which stage${
      ctx.featureNames.length > 0 ? ` — the request asks for ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")}` : ""
    }.`,
  outcome: () =>
    "Candidates find relevant roles and can follow every application, while recruiters see the whole pipeline and move people through stages without chasing email.",
  title: ({ input }) => {
    if (/\b(job board|job portal|job listings?)\b/i.test(input)) return "Job Board Platform";
    if (/\b(applicant tracking|recruiter|hiring pipeline)\b/i.test(input)) return "Recruitment & Applicant Tracking Platform";
    return "Job Recruitment Platform";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for candidates, with a recruiter dashboard for employers.`
          : "A responsive web application with a candidate job board and a separate recruiter dashboard.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Application stack",
      value: "A Next.js application with a relational database storing employers, jobs, candidates, applications, and stages.",
      source: "assumed",
    },
    {
      label: "File storage",
      value: "Resumes stored in private object storage and served through short-lived authorised links with type and size checks.",
      source: "assumed",
    },
    {
      label: "Email",
      value: "A transactional email provider for application confirmations, status updates, and interview invitations.",
      source: "assumed",
    },
    {
      label: "Authentication",
      value: "Separate candidate and employer accounts with role-based access checked on the server.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: ["Which equal-opportunity, consent, or data-retention rules apply, and how many jobs and applicants are expected?"],
    platform: ["Do candidates apply from a phone or desktop, and what do recruiters use day to day?"],
    integrations: ["Should jobs be syndicated to external job boards, and are calendar or LinkedIn connections needed?"],
    metrics: ["Which measures matter most — time to shortlist, applications per role, or interview attendance?"],
    nonFunctional: ["How sensitive is candidate data, and what retention and consent rules apply?"],
    problem: ["What breaks today when applications arrive — lost resumes, unclear stages, or slow responses?"],
    users: ["Who uses the platform — candidates, recruiters, employers, or platform staff?"],
  },
  questions: [
    {
      id: "q-rc-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 96,
      kind: "multi",
      prompt: "Who will use the recruitment platform?",
      help: "Select every group that needs access. Each group gets a different view and permissions.",
      options: [
        { value: "candidates", label: "Job seekers and candidates", hint: "Search roles and apply" },
        { value: "recruiters", label: "Recruiters and HR staff", hint: "Review applicants and schedule interviews" },
        { value: "employers", label: "Employers and hiring managers", hint: "Publish roles and make decisions" },
        { value: "admins", label: "Platform administrators", hint: "Approve employers and moderate posts" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-rc-hiring",
      field: "hiring",
      dimension: "functional",
      order: 30,
      priority: 95,
      kind: "multi",
      prompt: "Which hiring steps should the first release cover?",
      help: "Select every step from posting a job to making an offer. Only selected steps become requirements.",
      options: [
        { value: "postings", label: "Job postings", hint: "Publish and edit open roles" },
        { value: "applications", label: "Applications and resumes", hint: "Apply with profile and resume" },
        { value: "screening", label: "Screening and shortlisting", hint: "Stages and pipeline per job" },
        { value: "interviews", label: "Interview scheduling", hint: "Propose slots and confirm" },
        { value: "offers", label: "Offer management", hint: "Send and track offers" },
        { value: "not-decided", label: "Not decided yet", hint: "Leave the pipeline open for now" },
      ],
      allowOther: true,
      otherLabel: "Another step",
    },
    {
      id: "q-rc-matching",
      field: "matching",
      dimension: "functional",
      order: 40,
      priority: 90,
      kind: "multi",
      prompt: "How should candidates find jobs and recruiters find candidates?",
      help: "Select every search capability the first release needs.",
      options: [
        { value: "keyword-search", label: "Keyword search", hint: "By title, skill, or company" },
        { value: "filters", label: "Filters", hint: "Location, experience, remote, employment type" },
        { value: "alerts", label: "Job alerts", hint: "Email when a matching job is posted" },
        { value: "recommended-matches", label: "Recommended matches", hint: "Suggested jobs or candidates" },
      ],
      allowOther: true,
      otherLabel: "Another search feature",
    },
    {
      id: "q-rc-protections",
      field: "protections",
      dimension: "nonFunctional",
      order: 50,
      priority: 88,
      kind: "multi",
      prompt: "What candidate data requirements apply?",
      help: "These become non-functional requirements and constraints. Choose 'Not sure' if they still need confirming.",
      options: [
        { value: "consent", label: "Candidate consent", hint: "Agree before data is shared with an employer" },
        { value: "retention", label: "Data retention and deletion", hint: "Defined retention and self-service deletion" },
        { value: "anonymised-screening", label: "Anonymised screening", hint: "Hide name, age, and photo while screening" },
        { value: "audit-log", label: "Audit log of decisions", hint: "Who moved or rejected an application" },
        { value: "not-sure", label: "Not sure yet", hint: "Apply the standard baseline" },
      ],
      allowOther: true,
      otherLabel: "Another requirement",
    },
    {
      id: "q-rc-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 86,
      kind: "multi",
      prompt: "Does the platform need to connect to existing tools?",
      help: "Select all that apply, or choose 'None — standalone'.",
      options: [
        { value: "email", label: "Email delivery", hint: "Confirmations, updates, and invitations" },
        { value: "calendar", label: "Calendar sync", hint: "Google or Outlook for interviews" },
        { value: "job-boards", label: "External job boards", hint: "Syndicate jobs and collect applications" },
        { value: "linkedin", label: "LinkedIn profile import", hint: "Prefill candidate profiles" },
        { value: "resume-parsing", label: "Resume parsing", hint: "Extract skills and experience" },
        { value: "none", label: "None — standalone", hint: "No external connections in the first release" },
      ],
      allowOther: true,
      otherLabel: "Another tool",
    },
    {
      id: "q-rc-interview-followup",
      field: "interview-followup",
      dimension: "functional",
      order: 76,
      priority: 98,
      kind: "single",
      prompt: "How should interviews be arranged?",
      help: "This follow-up appears because interview scheduling was selected.",
      options: [
        { value: "self-scheduling", label: "Candidates pick from offered slots", hint: "Recruiter proposes times, candidate confirms" },
        { value: "recruiter-books", label: "Recruiter books the time", hint: "Recruiter sets the time and notifies the candidate" },
        { value: "calendar-sync", label: "Synced with interviewer calendars", hint: "Only free slots are offered" },
        { value: "video-links", label: "Automatic video meeting links", hint: "A meeting link is created on confirmation" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      followUp: true,
      when: (ctx) => ctx.picked("hiring", "interviews"),
    },
    {
      id: "q-rc-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Hiring policy, data retention, launch date, budget, or expected volume. One line is enough.",
      placeholder: "e.g. 200 jobs and 5,000 applicants in year one, launch in 3 months, budget around $25k",
      maxLength: 600,
    },
    {
      id: "q-rc-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the recruitment platform solve?",
      help: "One or two sentences about how hiring works today and where it breaks down.",
      placeholder: "e.g. Applications arrive by email, resumes sit in folders, and candidates are never told the outcome.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
};

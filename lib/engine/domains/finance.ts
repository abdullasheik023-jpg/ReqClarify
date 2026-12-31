import type { DomainDefinition, DomainFeature } from "./types";

const features: DomainFeature[] = [
  {
    id: "expense-tracking",
    name: "Expense tracking",
    patterns: [/\b(track(?:ing)? (?:my |our |their )?(?:expenses?|spending)|expenses?|spending|transactions?|receipts?)\b/i],
    detail:
      "Users record expenses with amount, date, category, and note, and can edit or delete any entry they added.",
    need: "See where money goes without a spreadsheet",
    metric: { metric: "Expenses recorded per active user", detail: "Average number of expenses logged per active user each month." },
  },
  {
    id: "budgeting",
    name: "Budgets & limits",
    patterns: [/\b(budgets?|budgeting|monthly limits?|spending limits?|over[- ]budget)\b/i],
    detail:
      "Users set a monthly budget per category, see what is left, and are warned before a category goes over.",
    need: "Stay inside a monthly limit",
    metric: { metric: "Budgets kept within limit", detail: "Share of monthly budgets that finish at or under their limit." },
  },
  {
    id: "income",
    name: "Income tracking",
    patterns: [/\b(income|salary|earnings?|payments? received|revenue)\b/i],
    detail: "Users record income sources and see them against spending for the same period.",
    need: "Compare what comes in with what goes out",
  },
  {
    id: "reports",
    name: "Spending reports & insights",
    patterns: [/\b(reports?|insights?|charts?|graphs?|summar(?:y|ies)|analytics|breakdown|trends?)\b/i],
    detail:
      "A monthly summary shows spending by category and over time, with the biggest changes highlighted.",
    need: "Understand spending patterns at a glance",
    metric: { metric: "Weekly report views", detail: "Share of active users who open a spending summary each week." },
  },
  {
    id: "goals",
    name: "Savings goals",
    patterns: [/\b(savings? goals?|save up|savings?|financial goals?|emergency fund|target amount)\b/i],
    detail: "Users set a target amount and date, record contributions, and see progress toward the goal.",
    need: "Track progress toward a savings target",
  },
  {
    id: "accounts",
    name: "Accounts & balances",
    patterns: [/\b(bank accounts?|accounts?|wallets?|balances?|cash|cards?)\b/i],
    detail: "Users keep several accounts or wallets with running balances, so totals reflect real money held.",
    need: "See balances across accounts in one place",
  },
  {
    id: "bills",
    name: "Bill reminders",
    patterns: [/\b(bills?|due dates?|reminders?|recurring payments?|subscriptions?)\b/i],
    detail: "Upcoming bills are listed with due dates, and users are reminded before each one falls due.",
    need: "Avoid missed or late payments",
  },
  {
    id: "categories",
    name: "Categories & tags",
    patterns: [/\b(categories|category|categories? and tags?|tags?|custom labels?)\b/i],
    detail: "Users create their own categories and tags so reports reflect how they actually spend.",
    need: "Sort spending the way they think about it",
  },
  {
    id: "accounts-security",
    name: "App lock & data export",
    patterns: [/\b(pin|biometric|fingerprint|face id|app lock|export (?:data|csv)|delete (?:my )?data|privacy)\b/i],
    detail: "The app can be locked with a PIN or biometrics, and users can export or delete their own data.",
    need: "Keep financial data private and portable",
  },
  {
    id: "import",
    name: "Statement import",
    patterns: [/\b(import (?:bank )?(?:statements?|csv|transactions?)|csv import|bank (?:sync|feed|statement)|upload (?:a )?statement)\b/i],
    detail: "Transactions are imported from a bank statement or CSV file, with duplicate detection before they are added.",
    need: "Avoid typing every transaction by hand",
    internal: true,
  },
];

export const financeDomain: DomainDefinition = {
  id: "finance",
  label: "Personal finance",
  summary: "Apps that help individuals track spending, plan budgets, and follow savings goals.",
  signals: [
    { pattern: /\b(personal finance|finance management|money management|financial management|budgeting app|expense (?:tracker|tracking|management)|spending tracker)\b/i, weight: 9, label: "personal finance" },
    { pattern: /\b(track(?:ing)? (?:expenses?|spending|income)|expenses?|budgets?|savings|spending|income)\b/i, weight: 3.5, label: "tracking money" },
    { pattern: /\b(bank accounts?|transactions?|bills?|payments? history|financial goals?|net worth)\b/i, weight: 2.5, label: "accounts and transactions" },
  ],
  features,
  nfrs: [
    {
      id: "data-privacy",
      title: "Financial data privacy",
      detail:
        "Users see only their own records, every read and write is checked on the server against the signed-in user, and data is encrypted in transit and at rest.",
    },
    {
      id: "calculation-accuracy",
      title: "Correct money calculations",
      detail:
        "Amounts are stored in minor units and totals, budget remainders, and report figures are recomputed on the server rather than trusted from the client.",
    },
    {
      id: "fast-entry",
      title: "Quick entry on mobile",
      detail: "A typical expense can be recorded in a few taps, and the form remembers the last used category and account.",
    },
    {
      id: "accessible-design",
      title: "Accessible on small screens",
      detail: "Key screens meet WCAG 2.1 AA contrast, work at 320px width, and support keyboard and screen-reader navigation.",
    },
  ],
  metrics: [
    { id: "weekly-logging", metric: "Expenses logged per week", detail: "Average number of expenses recorded per active user each week." },
    { id: "budget-adherence", metric: "Budgets kept within limit", detail: "Share of monthly budgets that finish at or under their limit." },
    { id: "retention", metric: "Monthly active users", detail: "Number of users who opened the app and recorded something in a month." },
    { id: "report-views", metric: "Report views per user", detail: "Average number of spending summaries opened per active user each month." },
  ],
  constraints: [
    {
      label: "Privacy & compliance",
      kind: "compliance",
      missing: "Not specified — confirm data-protection obligations and whether bank data is involved.",
    },
    {
      label: "Money sources",
      kind: "tech",
      missing: "Not specified — confirm whether transactions are entered by hand, imported, or synced with a bank.",
    },
    {
      label: "Budget",
      kind: "budget",
      missing: "Not specified — confirm the budget for development and hosting.",
    },
    {
      label: "Timeline",
      kind: "timeline",
      missing: "Not specified — confirm the target launch date.",
    },
  ],
  defaultAudience: {
    name: "Individuals managing their money",
    description: "People who want to see where their money goes and stay inside a budget.",
    needs: ["Record spending quickly", "Know what is left in each budget", "See spending patterns without a spreadsheet"],
  },
  audienceOptions: [
    { value: "individuals", label: "Individuals", hint: "Tracking their own income and spending" },
    { value: "households", label: "Households and couples", hint: "Sharing a budget across the household" },
    { value: "freelancers", label: "Freelancers and small businesses", hint: "Mixing personal and business spending" },
    { value: "students", label: "Students", hint: "Managing a limited monthly amount" },
  ],
  audienceProfiles: {
    individuals: {
      name: "Individuals",
      description: "People who want a clear view of their own spending and budgets.",
      needs: ["Record expenses in seconds", "See what is left in each budget"],
    },
    households: {
      name: "Households and couples",
      description: "People who share a budget and need one common view of spending.",
      needs: ["Track shared and personal spending", "Avoid duplicate entries"],
    },
    freelancers: {
      name: "Freelancers and small businesses",
      description: "People with irregular income who separate personal and business spending.",
      needs: ["Separate business expenses", "Export records for tax time"],
    },
    students: {
      name: "Students",
      description: "People managing a small monthly budget with limited income.",
      needs: ["Watch a tight monthly limit", "Get a warning before money runs out"],
    },
  },
  answers: {
    features: {
      track: {
        expenses: {
          title: "Expense tracking",
          detail: "Users record expenses with amount, date, category, and note, and can edit or delete any entry they added.",
          need: "See where money goes",
          metric: { metric: "Expenses recorded per active user", detail: "Average number of expenses logged per active user each month." },
        },
        income: {
          title: "Income tracking",
          detail: "Users record income sources and see them against spending for the same period.",
          need: "Compare money in against money out",
        },
        budgets: {
          title: "Budgets & limits",
          detail: "Users set a monthly budget per category, see what is left, and are warned before a category goes over.",
          need: "Stay inside a monthly limit",
          metric: { metric: "Budgets kept within limit", detail: "Share of monthly budgets that finish at or under their limit." },
        },
        "savings-goals": {
          title: "Savings goals",
          detail: "Users set a target amount and date, record contributions, and see progress toward the goal.",
          need: "Track progress toward a savings target",
        },
        bills: {
          title: "Bill reminders",
          detail: "Upcoming bills are listed with due dates, and users are reminded before each one falls due.",
          need: "Avoid missed payments",
        },
        accounts: {
          title: "Accounts & balances",
          detail: "Users keep several accounts or wallets with running balances, so totals reflect real money held.",
          need: "See balances across accounts in one place",
        },
      },
      insights: {
        "monthly-summary": {
          title: "Monthly spending summary",
          detail: "A monthly summary shows total spending, income, and what changed against the previous month.",
          need: "Understand the month at a glance",
        },
        "category-breakdown": {
          title: "Category breakdown",
          detail: "Spending is grouped by category with totals and shares for the selected period.",
          need: "See which categories take the most money",
        },
        "budget-alerts": {
          title: "Budget threshold warnings",
          detail: "Users are warned when a category reaches an agreed share of its budget and when it goes over.",
          need: "Be warned before going over budget",
        },
        trends: {
          title: "Spending trends",
          detail: "Charts show spending by month so users can see whether things are improving.",
          need: "See whether spending is trending up or down",
        },
        export: {
          title: "Export to CSV or PDF",
          detail: "Users export their transactions and summaries as CSV or PDF for their own records.",
          need: "Keep a copy of the records",
        },
      },
      "bill-reminders": {
        push: {
          title: "Push bill reminders",
          detail: "Users receive a push notification a few days before each bill is due, with the amount and account.",
          need: "Be reminded before a bill is due",
        },
        email: {
          title: "Email bill reminders",
          detail: "Upcoming bills are emailed before their due date, with a link to record the payment.",
          need: "Be reminded by email",
        },
        sms: {
          title: "SMS bill reminders",
          detail: "An SMS reminder is sent before each due date for users who prefer text messages.",
          need: "Be reminded by text message",
        },
        "in-app-only": {
          title: "In-app bill reminders",
          detail: "Upcoming bills are shown on the dashboard and highlighted when they fall due.",
          need: "See upcoming bills when opening the app",
        },
      },
      protections: {
        encryption: {
          title: "Encrypted financial data",
          detail: "Transaction data is encrypted in transit and at rest, and every query is scoped to the signed-in user.",
        },
        "app-lock": {
          title: "App lock with PIN or biometrics",
          detail: "Users lock the app with a PIN or biometrics and re-authenticate after a period of inactivity.",
        },
        "data-export": {
          title: "User data export and deletion",
          detail: "Users can export all their data and delete their account with its records.",
        },
        "no-bank-sharing": {
          title: "No bank credentials stored",
          detail: "The app never asks for or stores online-banking credentials; any bank connection uses a provider's consent flow.",
        },
        "not-sure": {
          title: "Standard data protection baseline",
          detail: "Baseline protection is applied: per-user access control, encryption in transit, and no sharing with third parties.",
        },
      },
    },
    users: {
      users: {
        individuals: {
          name: "Individuals",
          description: "People who want a clear view of their own spending and budgets.",
          needs: ["Record expenses in seconds", "See what is left in each budget"],
        },
        households: {
          name: "Households and couples",
          description: "People who share a budget and need one common view of spending.",
          needs: ["Track shared and personal spending", "Avoid duplicate entries"],
        },
        freelancers: {
          name: "Freelancers and small businesses",
          description: "People with irregular income who separate personal and business spending.",
          needs: ["Separate business expenses", "Export records for tax time"],
        },
        students: {
          name: "Students",
          description: "People managing a small monthly budget with limited income.",
          needs: ["Watch a tight monthly limit", "Get a warning before money runs out"],
        },
      },
    },
    integrations: {
      integrations: {
        "bank-sync": {
          name: "Bank account sync",
          detail: "Transactions fetched through an open-banking or aggregation provider using the user's consent, never stored bank credentials.",
        },
        "csv-import": {
          name: "CSV or statement import",
          detail: "Users upload a bank statement or CSV file; rows are validated and duplicates skipped before import.",
        },
        spreadsheets: {
          name: "Spreadsheet import and export",
          detail: "Existing budgets or transaction sheets imported and exported as CSV or Excel.",
        },
        notifications: {
          name: "Reminder notifications",
          detail: "An email, SMS, or push provider for bill and budget reminders.",
        },
      },
    },
    ignored: {
      integrations: ["none"],
      protections: ["not-sure"],
    },
  },
  problem: (ctx) =>
    `Spending is spread across accounts, cash, and statements, so people cannot see where their money goes or how much of a budget is left${
      ctx.featureNames.length > 0 ? ` — the request asks for ${ctx.featureNames.slice(0, 3).map((name) => name.toLowerCase()).join(", ")}` : ""
    }.`,
  outcome: () =>
    "Users record spending in seconds, see what is left in each budget, and understand their spending patterns without a spreadsheet.",
  title: ({ input }) => {
    if (/\b(expense|spending|receipt)\b/i.test(input)) return "Personal Expense Tracker";
    if (/\b(budget|budgeting)\b/i.test(input)) return "Personal Budgeting App";
    return "Personal Finance Management App";
  },
  technology: (ctx) => [
    {
      label: "Platform",
      value:
        ctx.platform.id !== "unknown"
          ? `${ctx.platform.label} for recording and reviewing spending.`
          : "A mobile-first web application that works offline briefly and installs to the home screen.",
      source: ctx.platform.id !== "unknown" ? "input" : "assumed",
    },
    {
      label: "Application stack",
      value: "A Next.js application with a relational database storing users, accounts, transactions, and budgets.",
      source: "assumed",
    },
    {
      label: "Money handling",
      value: "Amounts stored as integer minor units with the currency code, and totals recomputed on the server.",
      source: "assumed",
    },
    {
      label: "Authentication",
      value: "Email and password accounts with server-side sessions, and every record scoped to its owner.",
      source: "assumed",
    },
    {
      label: "Reporting",
      value: "Server-side aggregation for monthly summaries and category breakdowns, exported as CSV or PDF.",
      source: "assumed",
    },
  ],
  openQuestions: {
    constraints: ["Which data-protection rules apply, and must transactions be entered by hand or imported from a bank?"],
    platform: ["Should users manage money on a phone, a desktop browser, or both?"],
    integrations: ["Does the first release import statements, sync with a bank, or stay manual?"],
    metrics: ["Which measures matter most — weekly logging, budgets kept, or monthly active users?"],
    nonFunctional: ["How sensitive is the data, and what privacy or export expectations apply?"],
    problem: ["What is hard today about tracking spending — missing receipts, too many accounts, or no time to enter data?"],
    users: ["Is this for one person, a shared household, or freelancers with mixed spending?"],
  },
  questions: [
    {
      id: "q-pf-users",
      field: "users",
      dimension: "users",
      order: 20,
      priority: 96,
      kind: "single",
      prompt: "Who is this finance app for?",
      help: "Pick the closest group. This shapes accounts, sharing, and reports.",
      options: [
        { value: "individuals", label: "Individuals", hint: "Tracking their own income and spending" },
        { value: "households", label: "Households and couples", hint: "Sharing a budget across the household" },
        { value: "freelancers", label: "Freelancers and small businesses", hint: "Mixing personal and business spending" },
        { value: "students", label: "Students", hint: "Managing a small monthly amount" },
      ],
      allowOther: true,
      otherLabel: "Another group",
    },
    {
      id: "q-pf-track",
      field: "track",
      dimension: "functional",
      order: 30,
      priority: 94,
      kind: "multi",
      prompt: "What should users be able to track?",
      help: "Select what the first release must track. Only selected items become requirements.",
      options: [
        { value: "expenses", label: "Expenses", hint: "Amount, date, category, and note" },
        { value: "income", label: "Income", hint: "Salary and other money received" },
        { value: "budgets", label: "Monthly budgets", hint: "A limit per category with what is left" },
        { value: "savings-goals", label: "Savings goals", hint: "Target amount, date, and progress" },
        { value: "bills", label: "Bills and due dates", hint: "Upcoming payments with reminders" },
        { value: "accounts", label: "Accounts and balances", hint: "Cash, bank, and wallet balances" },
      ],
      allowOther: true,
      otherLabel: "Another thing to track",
    },
    {
      id: "q-pf-insights",
      field: "insights",
      dimension: "functional",
      order: 40,
      priority: 92,
      kind: "multi",
      prompt: "Which reports and insights do users need?",
      help: "Select every view the first release should include.",
      options: [
        { value: "monthly-summary", label: "Monthly spending summary", hint: "Totals and change against last month" },
        { value: "category-breakdown", label: "Category breakdown", hint: "Where the money went" },
        { value: "budget-alerts", label: "Budget threshold warnings", hint: "Warn before a category goes over" },
        { value: "trends", label: "Spending trends", hint: "Month-over-month charts" },
        { value: "export", label: "Export to CSV or PDF", hint: "Download for records or tax" },
      ],
      allowOther: true,
      otherLabel: "Another report",
    },
    {
      id: "q-pf-protections",
      field: "protections",
      dimension: "nonFunctional",
      order: 50,
      priority: 88,
      kind: "multi",
      prompt: "Which privacy and protection needs apply?",
      help: "These become non-functional requirements. Choose 'Not sure' if they still need confirming.",
      options: [
        { value: "encryption", label: "Encrypt financial data", hint: "In transit and at rest, per-user access" },
        { value: "app-lock", label: "App lock with PIN or biometrics", hint: "Re-authenticate after inactivity" },
        { value: "data-export", label: "Export and delete my data", hint: "Users own their records" },
        { value: "no-bank-sharing", label: "No bank credentials stored", hint: "Never ask for online banking details" },
        { value: "not-sure", label: "Not sure yet", hint: "Apply the standard baseline" },
      ],
      allowOther: true,
      otherLabel: "Another requirement",
    },
    {
      id: "q-pf-integrations",
      field: "integrations",
      dimension: "integrations",
      order: 60,
      priority: 86,
      kind: "multi",
      prompt: "Should the app connect to bank accounts or other tools?",
      help: "Select all that apply, or choose 'None — manual entry only'.",
      options: [
        { value: "bank-sync", label: "Bank account sync", hint: "Transactions fetched with the user's consent" },
        { value: "csv-import", label: "CSV or statement import", hint: "Upload a bank statement or CSV" },
        { value: "spreadsheets", label: "Spreadsheet import and export", hint: "Excel or Google Sheets" },
        { value: "notifications", label: "Reminder notifications", hint: "Email, SMS, or push reminders" },
        { value: "none", label: "None — manual entry only", hint: "Users type their own transactions" },
      ],
      allowOther: true,
      otherLabel: "Another service",
    },
    {
      id: "q-pf-bills-followup",
      field: "bill-reminders",
      dimension: "functional",
      order: 75,
      priority: 98,
      kind: "single",
      prompt: "How should bill reminders reach users?",
      help: "This follow-up appears because bill tracking was selected.",
      options: [
        { value: "push", label: "Push notification in the app", hint: "A few days before the due date" },
        { value: "email", label: "Email reminder", hint: "Sent before the due date" },
        { value: "sms", label: "SMS reminder", hint: "Text message before the due date" },
        { value: "in-app-only", label: "In-app reminder only", hint: "Shown next time the app opens" },
      ],
      allowOther: true,
      otherLabel: "Something else",
      followUp: true,
      when: (ctx) => ctx.picked("track", "bills") || ctx.featureIds.has("bills"),
    },
    {
      id: "q-pf-constraints",
      field: "constraints",
      dimension: "constraints",
      order: 80,
      priority: 74,
      kind: "text",
      prompt: "What constraints should the brief respect?",
      help: "Privacy rules, launch date, budget, or existing tools. One line is enough.",
      placeholder: "e.g. Local data-protection rules apply, launch in 2 months, budget around $12k",
      maxLength: 600,
    },
    {
      id: "q-pf-problem",
      field: "problem",
      dimension: "problem",
      order: 10,
      priority: 68,
      kind: "text",
      prompt: "What problem should the finance app solve?",
      help: "One or two sentences about how people track money today and where it breaks down.",
      placeholder: "e.g. Spending is spread across cash, cards, and statements, and the monthly spreadsheet is never finished.",
      maxLength: 600,
      when: (ctx) => ctx.finding("problem").status !== "found",
    },
  ],
};

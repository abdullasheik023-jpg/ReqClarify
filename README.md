# ReqClarify

ReqClarify turns rough, unclear project requests into structured, actionable project briefs. It analyses what the user actually wrote, detects what is missing, asks a short set of **context-aware** clarification questions with **domain-specific answer options**, and then assembles a traceable project brief that can be exported as Markdown, PDF, or JSON.

No AI model is connected. The engine is a transparent, deterministic rule-based system — and the product says so in the UI.

- Live app: deployed from this repository on Vercel
- Engine version: `rule-based engine v2` (`2.0.0`)
- Brief report version: `1.0`

---

## Table of contents

1. [Problem statement](#1-problem-statement)
2. [Solution overview](#2-solution-overview)
3. [The three-step workflow](#3-the-three-step-workflow)
4. [How the clarification engine works](#4-how-the-clarification-engine-works)
5. [Feature list](#5-feature-list)
6. [Technology stack](#6-technology-stack)
7. [Architecture](#7-architecture)
8. [Running the project locally](#8-running-the-project-locally)
9. [Environment variables](#9-environment-variables)
10. [Testing](#10-testing)
11. [API reference](#11-api-reference)
12. [Honesty and traceability rules](#12-honesty-and-traceability-rules)
13. [Known limitations](#13-known-limitations)
14. [Roadmap](#14-roadmap)

---

## 1. Problem statement

Most project ideas arrive as one loose sentence: *"We need an app for our clinic"* or *"I want a home automation system that monitors the water tank."* Teams start building before the gaps are found, so requirements are discovered late — during development, or after launch.

The usual fix is a **generic questionnaire**: the same questions and options for every idea. A home automation project ends up being asked about online payments and product reviews, the user loses trust, and the answers never make it back into the brief.

ReqClarify exists to close that gap:

- find the gaps in the **specific** request,
- ask questions that only make sense for **that** project,
- offer options that belong to **that** question,
- and carry every answer into a brief where each requirement can be traced back to the request or the answer that produced it.

## 2. Solution overview

1. **Understand first.** Before asking anything, the engine extracts the project domain, purpose, problem, target users, mentioned capabilities, named technologies, platform, stated constraints, and the dimensions that are still missing.
2. **Ask only what is missing.** Questions are chosen from the detected domain's question bank, filtered by what the request already states, and ranked by how much the missing answer matters.
3. **Ask follow-ups.** Answers change the question list: choosing card payment in an online store unlocks a question about the payment flow; choosing tank monitoring in a smart home unlocks a question about level sensing and motor control.
4. **Assemble a traceable brief.** Every functional requirement, non-functional requirement, constraint, integration, and success measure is tagged `input`, `answer`, `inferred`, or `assumed`, with a trace back to its source.
5. **Export.** Copy, download Markdown, JSON, or a formatted PDF report. The brief also travels in the report URL, so a shared link reproduces the document without a database.

## 3. The three-step workflow

| Step | Page | What happens |
| --- | --- | --- |
| 1. Describe | `/` (Hero composer) and `/workspace` | The user writes the project request (20–2000 characters) or loads an example. Validation messages explain exactly what is missing. |
| 2. Clarify | `/workspace` | A two-column workspace: a requirement analysis panel (completeness, found / partial / missing dimensions) and one focused question at a time with single-select, multi-select, custom "Something else", and skip. Progress is autosaved to a local draft. |
| 3. Brief | `/brief?d=…` | A document-style brief with twelve numbered sections, a completeness summary, and export to PDF, Markdown, JSON, and copy-to-clipboard. |

Navigation supports Previous / Skip / Next, editing the original request, starting over, and resuming an unfinished draft after a refresh.

## 4. How the clarification engine works

All engine code lives in `lib/engine/` and is deterministic: the same request and the same answers always produce the same questions and brief.

```
input
  ├─ normalize → word count → specificity (vague / partial / detailed)
  ├─ detectDomain()          weighted signals → domain + confidence + evidence
  ├─ extractEntities()       domain-specific named items (e.g. appliances)
  ├─ detectFeatures()        capability patterns → FeatureSignal[]
  ├─ parseConstraints()      timeline, budget, team, tech, compliance, hardware, connectivity, safety
  ├─ detectPlatform()        web app, mobile app, internal tool, website, API, automation
  ├─ detectAudiences()       named user groups
  └─ findings[]              one status per requirement dimension (found / partial / missing)
        ↓
  buildQuestions(analysis, answers)
        ├─ domain question bank filtered by `when(ctx)` (gaps + answer-driven follow-ups)
        ├─ ranked by priority, then ordered like a conversation
        └─ base budget 7 questions + up to 2 follow-ups
        ↓
  buildBrief({ analysis, questions, answers })
        ├─ resolveAnswers()   answers validated against each question's own options
        ├─ domain answer maps → functional / non-functional / users / tech / integrations / constraints
        ├─ assumptions + open questions for anything unanswered
        └─ completeness score per dimension with sources
```

### Domains

Ten scored domains plus a general fallback:

| Domain id | Label | Typical requests |
| --- | --- | --- |
| `home-automation` | Home automation | smart home, appliance control, water tank monitoring |
| `healthcare` | Healthcare | clinics, hospitals, patient records, appointments |
| `ecommerce` | E-commerce | online stores, carts, payments, fulfilment |
| `education` | Education | schools, courses, assignments, attendance |
| `software` | Software development | issue tracking, code review, CI/CD, releases |
| `food-delivery` | Food delivery | restaurants, menus, orders, riders, tracking |
| `agriculture` | Agriculture & IoT monitoring | soil sensors, irrigation, farm dashboards |
| `finance` | Personal finance | expenses, budgets, savings goals, reports |
| `recruitment` | Recruitment & hiring | job postings, applications, interviews |
| `social` | Social networking | profiles, posts, follows, messaging |
| `general` | General project | anything that does not clearly match a scored domain |

Each domain defines: signals, features, baseline non-functional requirements, metrics, constraints, audience, a question bank with question-specific options, answer maps that turn option values into requirements, and text builders for the problem statement, outcome, and title.

### Follow-up intelligence

A question marked `followUp` appears only after the answer it depends on is given. `buildQuestions(analysis, answers)` collects the option values already chosen, and follow-up predicates read them with `ctx.picked(field, …values)`. Examples:

- Home automation → *Stop the motor automatically* → follow-up about ultrasonic/float sensing, tank-full alert, low-water alert, automatic motor control.
- E-commerce → *Debit or credit card* → follow-up about hosted gateway, transaction confirmation, receipts, refund handling, retry.
- Food delivery → *Live order tracking* → follow-up about live map, status timeline, ETA, rider contact.
- Agriculture → *Water tank or source level* → follow-up about ultrasonic sensing, float switch, pressure sensor, alerts, motor control.
- Finance → *Bills and due dates* → follow-up about reminder channel.
- Recruitment → *Interview scheduling* → follow-up about self-scheduling, calendar sync, video links.
- Social → *Direct messaging* → follow-up about read receipts, attachments, group chat, mute/block, search.

Follow-ups are added on top of the base question budget so they never push out a core question such as constraints.

### Swapping in an AI model later

`lib/engine/contract.ts` defines the only interface the app depends on:

```ts
export interface ClarificationEngine {
  id: string;
  label: string;
  analyze(input: string, answers?: Answers): Promise<ClarificationPlan>;
  generateBrief(request: { input: string; answers: Answers }): Promise<ProjectBrief>;
}
```

To add a model: implement those two methods in `lib/engine/ai-engine.ts`, validate its output with `clarificationPlanSchema` and `briefSchema`, register it in `lib/engine/engine.ts` (already stubbed), and set `REQCLARIFY_ENGINE=ai`. No UI, route, or export code needs to change.

## 5. Feature list

**Product**
- Context-aware domain classification with confidence and evidence
- Requirement completeness analysis across 10 dimensions (found / partial / missing)
- Question-specific answer options — never recycled across domains
- Single-select, multi-select, custom "Something else", and skip on every question
- Follow-up questions driven by previous answers
- Traceable project brief: 12 numbered sections, requirement IDs, per-item source and trace
- Requirement completeness scoring with sources
- Export: PDF report, Markdown, JSON, copy to clipboard, and printable report view
- Draft autosave in the browser, resumable after refresh
- Deep-linkable briefs (brief encoded in the URL — no server storage)

**Engineering**
- Next.js App Router, React 19, TypeScript strict, Tailwind CSS v4
- Zod schemas at every boundary (API request, engine output, brief payload)
- Input validation: length limits, option allow-lists, answer shape limits, tamper resistance
- Security headers in `next.config.ts` (`nosniff`, referrer policy, HSTS, frame options, permissions policy)
- Responsive layouts verified from 320px to 1920px
- 98 automated tests (unit, regression, PDF, export, fuzz)

## 6. Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers) |
| UI | React 19, Tailwind CSS v4, shadcn-style primitives, lucide-react icons |
| Language | TypeScript (strict) |
| Validation | Zod 4 |
| PDF export | jsPDF |
| URL encoding of briefs | lz-string |
| Fonts | Inter (body) and Sora (headings) via `next/font` |
| Tests | Vitest |
| Runtime | Node.js (Vercel serverless for the two API routes) |

No database is required: the engine is pure computation and a brief travels inside its own URL.

## 7. Architecture

```
app/
  page.tsx                 Landing page (hero, how it works, engine, brief anatomy, CTA)
  workspace/page.tsx       Describe → Clarify workspace
  brief/page.tsx           Final brief (decoded from the URL)
  api/analyze/route.ts     POST input (+ optional answers) → analysis + questions
  api/brief/route.ts       POST input + answers → encoded brief
  layout.tsx               Fonts, metadata, viewport, background tokens
  globals.css              Design tokens (colors, spacing, typography)
components/
  landing/                 Landing page sections
  workspace/               Describe step, analysis panel, question card, flow state
  brief/                   Brief document, toolbar, report shell, unavailable state
  ui/                      Buttons, cards, inputs, badges, progress, alert, spinner
  site-header.tsx, site-footer.tsx, stepper.tsx, brand-mark.tsx
lib/
  engine/
    analyzer.ts            Context extraction, domain detection, findings
    domains/               Domain definitions + answer maps (10 domains + general)
    questions.ts           Question selection, ordering, follow-ups
    brief-builder.ts       Answer → requirement mapping, traceability, completeness
    rules-engine.ts        Rule-based engine implementation
    ai-engine.ts           Reserved stub for a future model
    engine.ts              Engine registry (REQCLARIFY_ENGINE)
    contract.ts            ClarificationEngine interface
    schemas.ts             Zod schemas + inferred types
    limits.ts              Input and payload limits
    dimensions.ts          The 10 requirement dimensions
    text.ts, catalog.ts    Text helpers, platform catalog
  export/                  Markdown and PDF rendering
  brief-codec.ts           Encode/decode a brief in the URL
  draft-storage.ts         Local draft save/restore
tests/                     Vitest suites (engine, brief, export, PDF, regression, fuzz)
```

The client never runs the engine: `/api/analyze` and `/api/brief` are the only entry points, and both re-validate their input and output with Zod.

## 8. Running the project locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

```bash
npm run build        # production build
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm test             # vitest run
```

To check the engine from the command line without the UI:

```bash
npx vitest run tests/regression-scenarios.test.ts
```

## 9. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `REQCLARIFY_ENGINE` | No | Engine id from `lib/engine/engine.ts`. Defaults to `rules`. Setting `ai` selects the unimplemented AI stub, which returns the "engine unavailable" error (503) rather than faking results. |

No API keys, database URLs, or secrets are needed. Nothing in the app reads a provider key today.

## 10. Testing

```bash
npm test
```

| Suite | What it covers |
| --- | --- |
| `tests/regression-scenarios.test.ts` | The 10 mandated project scenarios: domain detection, question relevance, option relevance, cross-domain option bans (no payments for healthcare, no e-commerce options for home automation, sensor questions for agriculture), answer mapping, follow-up questions, no duplicate questions, tampered answers |
| `tests/engine-domains.test.ts` | Per-domain detection, requirements, metrics, and question relevance for the five original domains |
| `tests/home-automation-regression.test.ts` | The original v1 home automation brief must keep working |
| `tests/brief.test.ts` | Answer → requirement mapping, traceability, skipped questions, tamper resistance, Markdown/JSON export |
| `tests/pdf.test.ts` | PDF report sections, pagination, text overflow, encoding |
| `tests/download.test.ts` | Download helper and filename handling |
| `tests/robustness-fuzz.test.ts` | Every sample across six answer patterns, extreme inputs (emoji, CJK, 2,000 characters, control characters), tampered and oversized answer payloads, URL encoding limits |

Manual QA checklist (performed on the deployed build):

1. Landing page → *Start a Brief* → Describe page.
2. Empty input, 10-character input, 2,001-character input → clear validation messages.
3. Submit a home automation request → questions and options are home-automation specific.
4. Answer "Stop the motor automatically" → tank sensing follow-up appears.
5. Refresh mid-clarification → draft and question restored.
6. Finish → brief opens, section contents match the answers.
7. Download PDF, Markdown, JSON; copy report; open the report in a new tab.
8. Repeat at 360px, 390px, 768px, 1024px, 1440px and 1920px widths.

## 11. API reference

### `POST /api/analyze`

```json
{ "input": "string (20–2000 characters)", "answers": { "...": "optional" } }
```

Returns `{ analysis, questions }`. Supplying `answers` refreshes the question list so follow-up questions appear.

### `POST /api/brief`

```json
{ "input": "string (20–2000 characters)", "answers": { "q-ha-tank": { "kind": "choice", "values": ["auto-cutoff"] } } }
```

Returns `{ encoded }` — the brief compressed into a URL-safe string that `/brief?d=…` decodes. Answer shapes: `choice` (values + optional other), `text`, or `skipped`.

Errors return `{ error, message }` with status `400` (validation), `503` (engine unavailable), or `500`.

## 12. Honesty and traceability rules

- Nothing is presented as a user requirement unless the user said it. Every item carries a source: `input`, `answer`, `inferred`, or `assumed`.
- Baseline non-functional requirements and proposed technology are tagged `assumed` and listed under Assumptions.
- Unanswered dimensions become **open questions**, not invented facts.
- The AI engine stub returns an error instead of fabricating an analysis.
- Answer values are validated against the options of the question they answer, so tampered payloads cannot inject requirements.

## 13. Known limitations

- **Rule-based matching only.** Domain detection uses weighted keyword signals. A request that names none of the domain keywords falls back to the general domain, which asks broader questions instead of guessing (for example by adding a free-text "what problem should this solve?").
- **No persistence.** Briefs live in their URL; there is no account, history, or sharing list. Clearing the URL loses the brief unless it was exported.
- **PDF styling is fixed.** The report uses built-in PDF fonts (no custom web fonts) so it renders the same everywhere.
- **English only.** Patterns, labels, and generated text are English.
- **Ten domains cover common requests**, not every industry; anything else uses the general domain.
- **Draft storage is per-browser** and cleared when the brief is generated.

## 14. Roadmap

1. **Model-backed engine (opt-in).** Implement `lib/engine/ai-engine.ts` against the existing schema contract to handle requests no domain matches, keeping the rule engine as the default and the source tagging unchanged.
2. **More domains** driven by real requests: logistics, real estate, HR, events, nonprofit case management.
3. **Accounts and saved briefs** with a database, so teams can revisit, compare, and share briefs by link.
4. **Brief editing and re-clarification.** Let the user edit a requirement in the brief and ask a targeted follow-up for just that section.
5. **Collaboration.** Comment on requirements, assign owners, and export to Jira/Linear/GitHub issues.
6. **Integrations** for delivery: Slack/Teams sharing, issue-tracker export, and a Word/DOCX export alongside PDF and Markdown.
7. **Accessibility and i18n.** Add localisation for non-English requests and expand WCAG test coverage with automated axe checks.

---

Built for the BuildWithBold Hackathon. ReqClarify is honest about what it is: a transparent, rule-based requirement-clarification engine that can be upgraded with a model later without changing the product around it.

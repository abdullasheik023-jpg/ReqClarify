# ReqClarify

ReqClarify turns rough, unclear project requests into structured, actionable project briefs. It analyses what the user actually wrote, detects what is missing, asks a short set of **context-aware** clarification questions with **domain-specific answer options**, and then assembles a traceable project brief that can be exported as Markdown, PDF, or JSON.

No AI model is connected. The engine is a transparent, deterministic rule-based system — and the product says so in the UI.

- Live app: deployed from this repository on Vercel
- Engine version: `rule-based engine v2` (`2.0.0`)
- Brief report version: `1.0`
- New in this release: **short share links** for briefs (Neon Postgres), **domain discovery** for ambiguous requests, rate-limited and size-capped APIs, and a Playwright end-to-end suite wired into GitHub Actions
- **Documentation package:** [`docs/`](./docs/README.md) — full project documentation, verification log, copy-ready submission details, quality audit, production screenshots, and the judge-facing PDF report [`docs/report/ReqClarify-Product-Report.pdf`](./docs/report/ReqClarify-Product-Report.pdf)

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
2. **Confirm the domain when it is unclear.** If the request fits more than one domain (or only matches loosely), the first question asks which kind of project it is. The pick re-runs the analysis against that domain, so every later question and option fits the chosen kind of project.
3. **Ask only what is missing.** Questions are chosen from the detected domain's question bank, filtered by what the request already states, and ranked by how much the missing answer matters.
4. **Ask follow-ups.** Answers change the question list: choosing card payment in an online store unlocks a question about the payment flow; choosing tank monitoring in a smart home unlocks a question about level sensing and motor control.
5. **Assemble a traceable brief.** Every functional requirement, non-functional requirement, constraint, integration, and success measure is tagged `input`, `answer`, `inferred`, or `assumed`, with a trace back to its source.
6. **Export or share.** Copy, download Markdown, JSON, or a formatted PDF report. The brief travels compressed in the report URL, and can also be published behind a short, unguessable link (`/b/<id>`) stored in Postgres.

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

### Domain discovery and confidence

`detectDomain()` scores every scored domain with weighted, word-bounded signals and then decides how sure it is:

- **Settled** — the best score is ≥ 10, or it leads the runner-up by ≥ 2 points. Questions go straight to that domain.
- **Close call** — two domains score within 2 points and the leader is below 10 (for example *"a pharmacy app where patients order medicine with a cart and checkout"* → healthcare 6, e-commerce 5). The result is flagged `ambiguous` with ranked candidates.
- **Loose match** — a single domain scores between 2 and 3.5 (for example *"a news website where readers can leave comments"* → social 2). Worth confirming instead of guessing.
- **General** — nothing meaningful matched (or several domains scored below 2).

When the result is ambiguous, `buildQuestions()` prepends a **domain discovery question** (`q-domain`, question 0) listing the candidate domains plus *"Something else"*. It is marked `discovery`, so it does not use up the 7-question base budget or the 2 follow-up slots. The answer is read back by `domainHintFromAnswers()` in `lib/engine/domains/index.ts`, and the engine re-runs `analyzeInput(input, { domainHint })`: features, entities, questions, and the final brief are all recomputed for the chosen domain. The analysis panel explains why the question is being asked. A skipped discovery question falls back to the provisional leader and leaves the uncertainty in the open questions.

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
- Domain discovery question when a request is ambiguous or only a loose match, with re-analysis from the chosen domain
- Requirement completeness analysis across 10 dimensions (found / partial / missing)
- Question-specific answer options — never recycled across domains
- Single-select, multi-select, custom "Something else", and skip on every question
- Follow-up questions driven by previous answers
- Traceable project brief: 12 numbered sections, requirement IDs, per-item source and trace
- Requirement completeness scoring with sources
- Export: PDF report, Markdown, JSON, copy to clipboard, and printable report view
- Share link: turns the report URL into a short, unguessable `/b/<id>` link (180-day expiry) with dedicated expired / unknown / unavailable states
- Draft autosave in the browser, resumable after refresh
- Deep-linkable briefs even without a database (brief encoded in the URL)

**Engineering**
- Next.js App Router, React 19, TypeScript strict, Tailwind CSS v4
- Neon Postgres + Drizzle ORM for share links (via Vercel's Neon integration)
- Zod schemas at every boundary (API request, engine output, brief payload, link responses)
- Input validation: length limits, option allow-lists, answer shape limits, tamper resistance
- Hardened APIs: JSON body size caps (413), per-client rate limits (429 + `Retry-After`), `Cache-Control: no-store`
- Security headers in `next.config.ts` (`nosniff`, referrer policy, HSTS, frame options, permissions policy)
- App icon (`app/icon.svg`), Apple touch icon (`app/apple-icon.png`), `robots.txt` and `sitemap.xml` (API, workspace and shared briefs are not indexed)
- Responsive layouts verified from 320px to 1920px, including automated phone-viewport checks
- 129 Vitest tests (unit, domain discovery, API hardening, share links, regression, PDF, export, fuzz) and 11 Playwright end-to-end tests
- GitHub Actions CI: typecheck → Vitest → production build → Playwright on the production server

## 6. Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Route Handlers) |
| UI | React 19, Tailwind CSS v4, shadcn-style primitives, lucide-react icons |
| Language | TypeScript (strict) |
| Validation | Zod 4 |
| PDF export | jsPDF |
| URL encoding of briefs | lz-string |
| Share-link storage | Neon Postgres via Drizzle ORM (`pg` pool) |
| Fonts | Inter (body) and Sora (headings) via `next/font` |
| Tests | Vitest (unit/integration) and Playwright (end-to-end) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |
| Runtime | Node.js (Vercel serverless for the API routes and `/b/[id]`) |

The engine is pure computation and a brief still travels inside its own URL. The database is only used for opt-in share links: without `DATABASE_URL` the whole app works and the share button explains that links are unavailable.

## 7. Architecture

```
app/
  page.tsx                 Landing page (hero, how it works, engine, brief anatomy, CTA)
  workspace/page.tsx       Describe → Clarify workspace
  brief/page.tsx           Final brief (decoded from the URL)
  b/[id]/page.tsx          Shared brief behind a short link (loaded from Postgres)
  api/analyze/route.ts     POST input (+ optional answers) → analysis + questions
  api/brief/route.ts       POST input + answers → encoded brief
  api/links/route.ts       POST encoded brief → short share link (validated, rate-limited)
  layout.tsx               Fonts, metadata, viewport, background tokens
  globals.css              Design tokens (colors, spacing, typography)
components/
  landing/                 Landing page sections
  workspace/               Describe step, analysis panel, question card, flow state
  brief/                   Brief document, toolbar (export + share link), report shell, unavailable states
  ui/                      Buttons, cards, inputs, badges, progress, alert, spinner
  site-header.tsx, site-footer.tsx, stepper.tsx, brand-mark.tsx
lib/
  db/
    index.ts               Lazy pg pool + Drizzle client (DATABASE_URL)
    schema.ts              brief_links table
  engine/
    analyzer.ts            Context extraction, domain detection, findings
    domains/               Domain definitions + answer maps (10 domains + general) + scoring/hints
    questions.ts           Question selection, ordering, discovery question, follow-ups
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
  brief-links.ts           Create/lookup share links (id format, expiry, payload validation)
  rate-limit.ts            In-memory fixed-window limiter for the API routes
  api.ts                   JSON body reader (size cap) + validation error helpers
  draft-storage.ts         Local draft save/restore
tests/                     Vitest suites (unit, discovery, API hardening, links, export, PDF, regression, fuzz)
e2e/                       Playwright suites (landing, clarify flow, share links, mobile)
.github/workflows/ci.yml   GitHub Actions pipeline
```

The client never runs the engine: `/api/analyze`, `/api/brief` and `/api/links` are the only entry points, and all of them re-validate their input and output with Zod. Shared briefs are decoded through `decodeBrief()` and schema-checked again on read, so a stored row can never render anything the brief schema does not allow.

Share links use the `brief_links` table:

```sql
CREATE TABLE public.brief_links (
  id text PRIMARY KEY,            -- 12-char base64url, 72 bits of entropy (unguessable)
  payload text NOT NULL,          -- the brief, LZ-compressed exactly like ?d=…
  domain_id text NOT NULL,
  title text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL -- now() + 180 days
);
CREATE INDEX brief_links_expires_at_idx ON public.brief_links (expires_at);
```

Anything that does not look like a link id (`[A-Za-z0-9_-]{12}`) is rejected before a query runs. Expired rows return an explicit *expired* state; rows that fail to decode return *unavailable* instead of crashing the page.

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
npm run test:e2e     # playwright test (needs `npm run build` first; starts the build on port 3100)
npm run verify:production  # 28 checks against the live site + fresh docs/screenshots
npm run build:report-pdf   # rebuild docs/report/ReqClarify-Product-Report.pdf from report.html
```

The end-to-end tests start the production server on port 3100 (`PLAYWRIGHT_PORT` overrides it). Locally they use the installed Google Chrome; in CI, `npx playwright install --with-deps chromium` provides the browser. Share-link specs run whenever `DATABASE_URL` is available (they read it from `.env.development.local` locally, or from the `DATABASE_URL` secret in CI) and are skipped with a clear message when it is not.

To check the engine from the command line without the UI:

```bash
npx vitest run tests/regression-scenarios.test.ts
```

## 9. Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | For share links | Postgres connection string for `brief_links`. Provisioned automatically when the Neon integration is connected to the Vercel project. Without it, the app still works end to end and share links return a clear "not available" message. |
| `REQCLARIFY_ENGINE` | No | Engine id from `lib/engine/engine.ts`. Defaults to `rules`. Setting `ai` selects the unimplemented AI stub, which returns the "engine unavailable" error (503) rather than faking results. |

No AI provider keys are needed. Nothing in the app reads a provider key today, and no brief content is sent to a third party.

## 10. Testing

```bash
npm test             # Vitest: unit, engine and API tests (129 tests)
npm run build && npm run test:e2e   # Playwright against the production build (11 tests)
```

| Suite | What it covers |
| --- | --- |
| `tests/regression-scenarios.test.ts` | The 10 mandated project scenarios: domain detection, question relevance, option relevance, cross-domain option bans (no payments for healthcare, no e-commerce options for home automation, sensor questions for agriculture), answer mapping, follow-up questions, no duplicate questions, tampered answers |
| `tests/domain-discovery.test.ts` | Ambiguous and loose-match detection, the discovery question (first, not counted against the base budget), re-analysis from the picked domain, "Something else" → general, invalid domain values ignored, brief built from the picked domain, skipped discovery, the pick never leaking into the brief |
| `tests/engine-domains.test.ts` | Per-domain detection, requirements, metrics, and question relevance for the five original domains |
| `tests/home-automation-regression.test.ts` | The original v1 home automation brief must keep working |
| `tests/brief.test.ts` | Answer → requirement mapping, traceability, skipped questions, tamper resistance, Markdown/JSON export |
| `tests/api-hardening.test.ts` | Rate limiter windows, budgets, 429 + `Retry-After`; JSON body cap (413), malformed and empty bodies (400); validation error shapes |
| `tests/brief-links.test.ts` | Link id format and uniqueness, malformed ids rejected without a query, encode/decode round trip, "unavailable" without `DATABASE_URL`, and (with a database) create/lookup, expiry, missing and corrupted payloads |
| `tests/pdf.test.ts` | PDF report sections, pagination, text overflow, encoding |
| `tests/download.test.ts` | Download helper and filename handling |
| `tests/robustness-fuzz.test.ts` | Every sample across six answer patterns, extreme inputs (emoji, CJK, 2,000 characters, control characters), tampered and oversized answer payloads, URL encoding limits |
| `e2e/landing.spec.ts` | Landing page renders, header routes to the workspace, no horizontal overflow at 360px |
| `e2e/clarify-flow.spec.ts` | Full browser flow: describe → answer every question (handling the in-place domain discovery swap) → brief; JSON/Markdown/PDF downloads validated; brief content checked for the right requirements and no cross-domain leakage; ambiguous request → domain picker → e-commerce brief; skipping every question leaves open questions; too-short input shows the validation message |
| `e2e/share-link.spec.ts` | Create a share link, open `/b/<id>` in a second tab and confirm the same brief; unknown / malformed / expired links show their dedicated states; invalid payloads rejected by `/api/links` (skipped when `DATABASE_URL` is absent) |
| `e2e/mobile.spec.ts` | Home → workspace → brief at a 375×720 touch viewport with no horizontal overflow and tappable primary actions |

CI (`.github/workflows/ci.yml`) runs on every push to `main`, on pull requests, and manually (`workflow_dispatch`): `npm ci` → `npm run typecheck` → `npm run test` → `npm run build` → `npx playwright install --with-deps chromium` → `npm run test:e2e`. Add a `DATABASE_URL` repository secret to include the share-link specs; without it they are reported as skipped and a job-summary line states that the secret is not set. Step-by-step instructions are in [`docs/VERIFICATION.md`](./docs/VERIFICATION.md).

Manual QA checklist (performed on the deployed build):

1. Landing page → *Start a brief* → Describe page.
2. Empty input, 10-character input, 2,001-character input → clear validation messages.
3. Submit a home automation request → questions and options are home-automation specific.
4. Answer "Stop the motor automatically" → tank sensing follow-up appears.
5. Submit "a pharmacy app where patients order medicine with a cart and checkout" → first question asks which domain fits; pick E-commerce → analysis panel and questions switch to e-commerce.
6. Refresh mid-clarification → draft and question restored.
7. Finish → brief opens, section contents match the answers.
8. Create a share link → open it in a new tab → same brief, link visible; try a made-up `/b/...` id and `/brief?d=nonsense` → clear "incomplete" state.
9. Download PDF, Markdown, JSON; copy report.
10. Repeat at 360px, 390px, 768px, 1024px, 1440px and 1920px widths.

## 11. API reference

All API routes return `Cache-Control: no-store`, cap the JSON body size (64 KB; 200 KB for `/api/links`), and apply a per-client, per-route in-memory rate limit (HTTP 429 with `Retry-After`).

### `POST /api/analyze`

```json
{ "input": "string (20–2000 characters)", "answers": { "...": "optional" } }
```

Returns `{ analysis, questions }`. Supplying `answers` refreshes the question list so follow-up questions appear, and a `q-domain` choice re-runs the analysis with that domain. Rate limit: 60 requests/minute.

### `POST /api/brief`

```json
{ "input": "string (20–2000 characters)", "answers": { "q-ha-tank": { "kind": "choice", "values": ["auto-cutoff"] } } }
```

Returns `{ encoded }` — the brief compressed into a URL-safe string that `/brief?d=…` decodes. Answer shapes: `choice` (values + optional other), `text`, or `skipped`. Rate limit: 30 requests/minute.

### `POST /api/links`

```json
{ "encoded": "the string returned by POST /api/brief" }
```

Returns `201 { id, path: "/b/<id>", expiresAt }`. The payload is decoded and schema-validated before storage; anything that is not a readable brief is rejected. Rate limit: 12 requests/minute.

Errors return `{ error, message }` with status `400` (validation / unreadable brief), `413` (body too large), `429` (rate limited), `503` (engine or storage unavailable), or `500`.

## 12. Honesty and traceability rules

- Nothing is presented as a user requirement unless the user said it. Every item carries a source: `input`, `answer`, `inferred`, or `assumed`.
- Baseline non-functional requirements and proposed technology are tagged `assumed` and listed under Assumptions.
- Unanswered dimensions become **open questions**, not invented facts.
- The AI engine stub returns an error instead of fabricating an analysis.
- Answer values are validated against the options of the question they answer, so tampered payloads cannot inject requirements.

## 13. Known limitations

- **Rule-based matching only.** Domain detection uses weighted keyword signals, with a discovery question covering ambiguous or loose matches. A request that names none of the domain keywords falls back to the general domain, which asks broader questions instead of guessing.
- **No accounts or history.** Briefs are not listed anywhere. A share link is opt-in, stores only the generated brief, is unguessable but not access-controlled (anyone with the link can open it), and expires after 180 days. Expired rows stay in the table until pruned; run `DELETE FROM brief_links WHERE expires_at < now();` to clean up.
- **Rate limits are per instance.** The limiter keeps counters in process memory, so it protects an instance from bursts and loops but is not a global quota across serverless instances. Put a shared store (e.g. Upstash Redis) in front if you need hard limits.
- **PDF styling is fixed.** The report uses built-in PDF fonts (no custom web fonts) so it renders the same everywhere.
- **English only.** Patterns, labels, and generated text are English.
- **Ten domains cover common requests**, not every industry; anything else uses the general domain.
- **Draft storage is per-browser** and cleared when the brief is generated.

## 14. Roadmap

1. **Model-backed engine (opt-in).** Implement `lib/engine/ai-engine.ts` against the existing schema contract to handle requests no domain matches, keeping the rule engine as the default and the source tagging unchanged.
2. **More domains** driven by real requests: logistics, real estate, HR, events, nonprofit case management.
3. **Accounts and saved briefs** on top of the existing `brief_links` table, so teams can revisit, compare, and manage their briefs (one-off sharing is already covered by short links).
4. **Brief editing and re-clarification.** Let the user edit a requirement in the brief and ask a targeted follow-up for just that section.
5. **Collaboration.** Comment on requirements, assign owners, and export to Jira/Linear/GitHub issues.
6. **Integrations** for delivery: Slack/Teams sharing, issue-tracker export, and a Word/DOCX export alongside PDF and Markdown.
7. **Accessibility and i18n.** Add localisation for non-English requests and expand WCAG test coverage with automated axe checks.

---

Built for the BuildWithBold Hackathon. ReqClarify is honest about what it is: a transparent, rule-based requirement-clarification engine that can be upgraded with a model later without changing the product around it.

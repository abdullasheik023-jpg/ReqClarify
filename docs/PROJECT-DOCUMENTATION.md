# ReqClarify — Project Documentation

**Turn a vague request into a brief your team can build.**

| | |
| --- | --- |
| Project | **ReqClarify** — requirement clarification workspace |
| Live product | https://reqclarify.vercel.app |
| Repository | https://github.com/abdullasheik023-jpg/ReqClarify |
| Production commit verified for this package | `6268277` |
| Engine | Rule-based engine v2, version `2.0.0` (deterministic — no AI model connected) |
| Brief report schema | version `2` (URL codec), brief report version `1.0` |
| Stack | Next.js 16 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · Neon Postgres + Drizzle ORM · Vitest · Playwright |
| Event | BuildWithBold Hackathon — Round 2 final submission |
| Documentation prepared | 31 December 2026 |

---

## Contents

1. [Overview](#1-overview)
2. [Problem statement](#2-problem-statement)
3. [Proposed solution](#3-proposed-solution)
4. [Target users](#4-target-users)
5. [Complete feature list](#5-complete-feature-list)
6. [User workflow](#6-user-workflow)
7. [Technical architecture](#7-technical-architecture)
8. [Technology stack](#8-technology-stack)
9. [Database design](#9-database-design)
10. [API details](#10-api-details)
11. [Domain discovery and clarification logic](#11-domain-discovery-and-clarification-logic)
12. [Security and reliability measures](#12-security-and-reliability-measures)
13. [Testing strategy and verified results](#13-testing-strategy-and-verified-results)
14. [Screenshots of the working application](#14-screenshots-of-the-working-application)
15. [Known limitations](#15-known-limitations)
16. [Future roadmap](#16-future-roadmap)
17. [Appendix — release history and evidence](#17-appendix--release-history-and-evidence)

---

## 1. Overview

ReqClarify is a web application that converts a rough, incomplete project request — one or two sentences — into a structured, **traceable** project brief.

The user describes what they want to build. ReqClarify analyses what was actually written, shows which requirement dimensions are already covered and which are missing, asks a short set of questions chosen for **that kind of project**, and then assembles a project brief in which every requirement can be traced back to either the original request or the answer that produced it. The brief can be copied, exported as Markdown, JSON or a multi-page PDF report, and published behind a short, unguessable share link.

Three properties define the product:

- **Transparent.** The clarification engine is a deterministic rule-based system. The same request and the same answers always produce the same questions and the same brief. The UI states plainly that no AI model is connected.
- **Context-aware.** A home-automation request is never asked about shopping carts; a clinic request is never asked about product reviews. When a request could fit more than one domain, ReqClarify asks which one instead of guessing.
- **Traceable.** Nothing is presented as a user requirement unless the user said it. Every item is tagged `input`, `answer`, `inferred` or `assumed`, with a trace line back to its source. Unanswered dimensions become open questions, not invented facts.

The product was delivered in three iterations — an MVP, an engine + PDF-report upgrade, and a Round 2 reliability and shareability upgrade — without changing the core three-step workflow.

---

## 2. Problem statement

Most project ideas arrive as one loose sentence: *“We need an app for our clinic”* or *“I want a home automation system that monitors the water tank.”* Teams start building before the gaps are found, so missing requirements are discovered late — during development, or after launch — when they are expensive to fix.

The usual fixes fail in predictable ways:

| Common fix | Why it fails |
| --- | --- |
| A generic questionnaire | The same questions and options for every idea. A home-automation project gets asked about online payments and product reviews, the user loses trust, and the answers never make it back into the brief. |
| A blank document template | It records requirements, but does not help find them. It also cannot show what is missing or where each requirement came from. |
| An opaque “AI requirements generator” | It can fabricate plausible-sounding features, cannot explain its reasoning, and hides which statements are facts versus guesses. |

ReqClarify exists to close that gap:

- find the gaps in the **specific** request,
- ask questions that only make sense for **that** project,
- offer options that belong to **that** question,
- and carry every answer into a brief where each requirement is traceable to the request or the answer that produced it.

---

## 3. Proposed solution

ReqClarify implements a guided **Describe → Clarify → Brief** workflow on top of a domain-aware rule engine.

1. **Understand first.** Before asking anything, the engine extracts the project domain, purpose, problem, target users, mentioned capabilities, named technologies, platform, stated constraints, and the requirement dimensions that are still missing.
2. **Confirm the domain when it is unclear.** If the request fits more than one domain (or only matches loosely), the first question asks which kind of project it is. The pick re-runs the analysis against that domain so every later question and option fits the chosen kind of project.
3. **Ask only what is missing.** Questions come from the detected domain’s question bank (94 questions across 11 domains), are filtered by what the request already states, and are ranked by how much the missing answer matters. A base budget of 7 questions is enforced.
4. **Ask follow-ups.** Answers change the question list: choosing card payment in an online store unlocks a question about the payment flow; choosing tank monitoring in a smart home unlocks a question about level sensing and motor control. Up to 2 follow-ups are added on top of the base budget.
5. **Assemble a traceable brief.** Functional requirements, non-functional requirements, constraints, integrations and success measures are tagged `input`, `answer`, `inferred` or `assumed`, with a trace back to their source. Unanswered dimensions become open questions.
6. **Export or share.** Copy, download Markdown, JSON or a formatted multi-page PDF report. The brief travels compressed in the report URL (`/brief?d=…`), and can be published behind a short, unguessable link (`/b/<id>`) stored in Postgres with a 180-day expiry.

What was deliberately **not** built: accounts, dashboards, billing, AI chat or anything unrelated to requirement clarification. The product stays focused on the clarification workflow.

---

## 4. Target users

| User | Situation | What ReqClarify gives them |
| --- | --- | --- |
| **Students and hackathon teams** | Have a one-line project idea and must write a proposal or start building quickly | A structured brief with functional / non-functional requirements, constraints and success measures in a few minutes, with no account |
| **Freelancers and small agencies** | Receive a vague client request (“an app for my salon”) and need to scope it before quoting | Clarifying questions to send back to the client, and a traceable brief that becomes the scope of work |
| **Product managers and business analysts** | Turn stakeholder wishes into a specification | Gap analysis across 10 dimensions, open questions for stakeholders, and a shareable report for review |
| **Software developers and tech leads** | Need to know what is actually being asked before estimating | Requirements tagged by source, explicit assumptions to confirm, and a PDF / Markdown / JSON brief to attach to a ticket |
| **Lecturers and students of requirements engineering** | Want a transparent example of requirement elicitation | A deterministic, inspectable rule engine — every question, option and trace can be explained |

The product is intentionally **account-free**: anyone can go from landing page to a finished brief without signing up. Sharing is opt-in per brief through a short link.

---

## 5. Complete feature list

### Product features

**Describe**
- Landing page with hero composer — the project request can be typed directly on the landing page and handed to the workspace.
- Six built-in example requests (smart home, clinic, bakery store, school platform, developer tool, salon booking) to start in one click.
- Input validation with specific messages: empty, too short (minimum 20 characters, “N to go”), and too long (maximum 2,000 characters, “N over the limit”).
- Draft autosave in the browser; an unfinished clarification can be resumed after a refresh.

**Clarify**
- Requirement analysis panel with a specificity label (*vague request* / *partly specified* / *detailed*) and a 10-dimension breakdown: found, partially specified, missing.
- Domain detection with confidence, matched signals and evidence (e.g. *Home automation — detected: lights, fans*).
- **Domain discovery question** when a request is ambiguous or only a loose match — candidates are listed with a short description, and the pick re-analyses the request in place.
- One focused question at a time, with a progress indicator (“Question 3 of 8”) and a dimension label.
- Question-specific answer options — never recycled across domains — with single-select, multi-select, custom “Something else” free text (max 280 characters), and a **“Not sure — skip”** option on every question.
- A “Why we ask” explanation on every question.
- **Answer-driven follow-up questions** added on top of the base 7-question budget.
- Previous / Next navigation, editing the original request, and starting over.

**Brief**
- 12 numbered sections: project overview, problem statement, target users, functional requirements, non-functional requirements, technology & integrations, constraints, expected outcomes, success metrics, assumptions, open questions, completeness summary.
- Unique requirement IDs (`FR-01…`, `NFR-01…`, `SM-01…`) with title, description, trace line and a source tag (`From your input`, `From your answer`, `Inferred by engine`, `Assumed`).
- Requirement completeness scoring and a per-dimension completeness table.
- **PDF report** — a real multi-page A4 document generated in the browser with jsPDF: cover page with brand, title, overview, date, report version and engine version; 13 report sections; page numbers; header and footer; requirement IDs; no clipped text; automatic page breaks and long-text wrapping.
- **Markdown** download, **JSON** download (schema-versioned `version: 2`), copy Markdown to the clipboard, and a print-friendly report view.
- **Short share link** — “Create share link” stores the brief in Postgres and returns `/b/<12-char id>`; a copy button copies the URL; the page shows the expiry date; reopening shows the identical brief.
- Dedicated states for shared links: **expired**, **unknown / incomplete**, and **storage unavailable** — never a crash or a blank page.
- Deep-linkable briefs even without a database: the brief is LZ-compressed into the URL (`/brief?d=…`) and schema-validated on read.

### Engineering features

- Next.js 16 App Router with React 19 Server/Client Components and Route Handlers; TypeScript strict.
- Tailwind CSS v4 design tokens (navy / blue / tint / surface palette, Inter + Sora typography).
- Zod 4 schemas at every boundary: API request, engine output, brief payload, share-link request and response.
- Input limits and allow-lists: 20–2,000-character request, answers validated against each question’s own options, 280-character custom answers, bounded answer counts.
- Hardened APIs: JSON body caps (64 KB; 200 KB for `/api/links`) → `413`; per-client, per-route rate limits → `429` with `Retry-After`; `Cache-Control: no-store` on every API response.
- Security headers in `next.config.ts`: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- App icon (`app/icon.svg`), Apple touch icon (`app/apple-icon.png`), `robots.txt` (API, workspace, briefs disallowed) and `sitemap.xml`.
- Responsive layouts verified at 390 px, 768 px and 1440 px (and 375×720 in the mobile E2E spec), with automated horizontal-overflow checks.
- **129 Vitest tests** across 10 suites and **11 Playwright end-to-end tests** across 4 specs.
- GitHub Actions CI: typecheck → Vitest → production build → Playwright against the production server, on pushes to `main`, on pull requests, and manually (`workflow_dispatch`).
- Reproducible production walkthrough (`npm run verify:production`) that checks 28 behaviours against the live site and captures the documentation screenshots.

---

## 6. User workflow

```
 ┌──────────────┐      ┌──────────────────────────────┐      ┌───────────────────────────┐
 │  1. Describe │ ───▶ │  2. Clarify                  │ ───▶ │  3. Brief                 │
 │  /           │      │  /workspace                  │      │  /brief?d=…  or  /b/<id>  │
 │  /workspace  │      │                              │      │                           │
 └──────────────┘      └──────────────────────────────┘      └───────────────────────────┘
```

| Step | Page | What happens |
| --- | --- | --- |
| **1. Describe** | `/` (hero composer) and `/workspace` | The user writes the project request (20–2,000 characters) or loads an example. Validation explains exactly what is missing. |
| **2. Clarify** | `/workspace` | A two-column workspace: a requirement analysis panel (specificity, completeness, found / partial / missing dimensions, domain evidence) and one focused question at a time with answer options, custom “Something else”, and skip. Answers refresh the question list so follow-ups appear; a domain-discovery pick re-analyses the request. Draft autosaves to the browser. |
| **3. Brief** | `/brief?d=…` or `/b/<id>` | A document-style brief with 12 numbered sections, a completeness summary, a source-tag legend, and actions to download PDF / Markdown / JSON, copy Markdown, print, or create a short share link. |

**Detail of the Clarify step**

1. The request is sent to `POST /api/analyze`. The response contains the analysis and the ranked question list.
2. The analysis panel shows the detected domain, matched evidence, and the status of the 10 dimensions. *Missing* and *partial* dimensions become questions.
3. When the domain result is ambiguous or a loose match, `q-domain` is prepended as question 1. Choosing a candidate calls `/api/analyze` again with the same input plus the domain answer; the engine re-runs `analyzeInput(input, { domainHint })` and replaces the question list in place.
4. Each answer is stored locally. When every answer is unchanged, the client calls `/api/analyze` with the answers to refresh follow-up questions, then the user moves to the next question.
5. On the last question, **Generate brief** calls `POST /api/brief`, which returns the compressed brief. The browser navigates to `/brief?d=<encoded>`.
6. The brief page decodes and validates the payload. Exports run entirely in the browser. **Create share link** posts the encoded brief to `POST /api/links`; the API validates it again and stores the brief, returning `/b/<id>`.

**Share-link states**

| State | What the user sees |
| --- | --- |
| Valid link | The same brief, the permanent share URL (`/b/<id>`), the copy button, and “The link stays active until <date>.” |
| Expired | “This share link has expired” with a call to start a new brief. |
| Unknown / malformed id / corrupted payload | “This brief link is incomplete” with a call to start a new brief. |
| Storage not configured | A clear “share links are not available right now — you can still copy or download the brief” message; the rest of the app keeps working. |

---

## 7. Technical architecture

### System diagram

```
                              ┌─────────────────────────────────────────────────────────┐
                              │                        Browser                           │
                              │  React 19 client components (Tailwind v4, shadcn-style) │
                              │  / · /workspace · /brief · /b/[id]                      │
                              │  draft autosave · clipboard · jsPDF export · lz-string  │
                              └───────────────┬─────────────────────────────────────────┘
                                              │ fetch (JSON, same-origin)
              ┌───────────────────────────────┼───────────────────────────────────┐
              ▼                               ▼                                   ▼
   ┌────────────────────┐         ┌────────────────────┐              ┌────────────────────┐
   │  POST /api/analyze │         │  POST /api/brief   │              │  POST /api/links   │
   │  60 req/min        │         │  30 req/min        │              │  12 req/min        │
   │  64 KB body cap    │         │  64 KB body cap    │              │  200 KB body cap   │
   └─────────┬──────────┘         └─────────┬──────────┘              └─────────┬──────────┘
             │ Zod validate                 │ Zod validate                     │ Zod validate
             ▼                              ▼                                  ▼ decodeBrief + schema
   ┌─────────────────────────────────────────────────────┐        ┌───────────────────────────┐
   │        ClarificationEngine (lib/engine/contract)    │        │  lib/brief-links.ts       │
   │  rules engine v2.0.0  (default)                     │        │  id = 9 random bytes      │
   │  ai-engine stub  → 503 EngineUnavailable (never     │        │  → 12-char base64url      │
   │  fabricates output)                                 │        │  expiry = now + 180 days  │
   │                                                     │        └────────────┬──────────────┘
   │  analyze()      generateBrief()                     │                     │ Drizzle ORM (pg pool)
   │     │                 │                             │                     ▼
   │     ▼                 ▼                             │        ┌───────────────────────────┐
   │  analyzer.ts      brief-builder.ts                  │        │  Neon Postgres            │
   │  domains/*        questions.ts / answer maps        │        │  public.brief_links       │
   │  text.ts          domains/* (11 domains)            │        │  (id, payload, domain_id, │
   │                                                     │        │   title, created_at,      │
   └─────────────────────────────────────────────────────┘        │   expires_at)             │
                                                                  └────────────┬──────────────┘
   Server component  /b/[id]  ── getBriefLink(id) ─────────────────────────────┘
   → found → <BriefDocument>   expired / missing / unavailable → dedicated states
   /brief?d=… → decodeBrief() → schema check → <BriefDocument>
```

### Key architectural decisions

| Decision | Why |
| --- | --- |
| **The engine lives on the server only.** The client calls `/api/analyze`, `/api/brief`, `/api/links`; it never imports the engine. | One validated entry point, consistent behaviour, no rule logic shipped to the browser. |
| **The brief travels inside its own URL** (`lz-string`, compressed JSON, schema-validated on read). | Briefs are shareable and deep-linkable with **no storage required**; the database is only used for opt-in short links. |
| **Storage is optional and isolated** in `lib/brief-links.ts` + `lib/db/`. | Without `DATABASE_URL` the product still works end to end; `/api/links` returns `503 storage_unavailable` and the UI explains it. |
| **A single `ClarificationEngine` interface** (`analyze`, `generateBrief`) with a registry (`REQCLARIFY_ENGINE`). | The rule engine is the default; the AI stub returns “engine unavailable” instead of faking results. Adding a model means implementing the interface — no UI, route or export code changes. |
| **Zod at every boundary.** | API request bodies, engine output, brief JSON, decoded URL payloads and link responses are all validated; stored rows can never render anything the brief schema does not allow. |
| **Deterministic engine.** | Same input + same answers ⇒ same questions and brief. Explains itself and is fully testable without network calls. |

### Route map

| Route | Type | Purpose |
| --- | --- | --- |
| `/` | Static | Landing page: hero composer, brief strip, how it works, gap analysis, brief anatomy, engine explanation, CTA |
| `/workspace` | Static (client flow) | Describe → Clarify workspace |
| `/brief` | Dynamic | Final brief, decoded from `?d=` |
| `/b/[id]` | Dynamic (server) | Shared brief loaded from Postgres, with expired / unknown / unavailable states |
| `/api/analyze` | Route handler | `POST` input (+ optional answers) → analysis + questions |
| `/api/brief` | Route handler | `POST` input + answers → encoded brief |
| `/api/links` | Route handler | `POST` encoded brief → short share link |
| `/icon.svg`, `/apple-icon.png`, `/robots.txt`, `/sitemap.xml` | Metadata routes | App icon, robots rules, sitemap |

### Codebase map

```
app/                         Pages, API route handlers, metadata routes, layout, globals.css
components/
  landing/                   Landing sections (hero composer, how it works, gap analysis, brief anatomy, engine, CTA)
  workspace/                 Describe step, analysis panel, question card, flow state machine
  brief/                     Brief document, toolbar (exports + share link), report shell, unavailable states, source tags
  ui/                        Button, card, input, label, textarea, badge, progress, alert, spinner, separator, empty
  site-header.tsx, site-footer.tsx, stepper.tsx, brand-mark.tsx
lib/
  engine/
    analyzer.ts              Context extraction, domain detection, findings per dimension
    domains/                 11 domain definitions (signals, features, questions, options, answer maps, text builders)
    questions.ts             Question selection, ranking, discovery question, follow-ups, budgets
    brief-builder.ts         Answer → requirement mapping, traceability, completeness, assumptions, open questions
    rules-engine.ts          RuleBasedEngine implementation of ClarificationEngine
    ai-engine.ts             Reserved stub — throws EngineUnavailableError
    engine.ts, contract.ts   Registry + interface
    schemas.ts, limits.ts    Zod schemas/types; input, payload and question limits
    dimensions.ts, text.ts, catalog.ts
  export/markdown.ts, export/pdf.ts
  brief-codec.ts             Encode / decode + validate a brief in the URL
  brief-links.ts             Share-link ids, creation, lookup, expiry
  db/index.ts, db/schema.ts  Lazy pg pool + Drizzle client; brief_links table
  api.ts                     JSON body reader with size cap; validation error helper
  rate-limit.ts              In-memory fixed-window limiter (per client, per route)
  draft-storage.ts           Local draft save / restore
  samples.ts, format.ts, download.ts, utils.ts
scripts/
  verify-production.mjs      Live-site walkthrough: 28 checks + documentation screenshots
  build-report-pdf.mjs       Renders docs/report/report.html → docs/report/ReqClarify-Product-Report.pdf
  engine-smoke.ts            CLI smoke check of the engine
tests/                       10 Vitest suites (129 tests)
e2e/                         4 Playwright specs (11 tests)
docs/                        This documentation package, screenshots, report, verification output
.github/workflows/ci.yml     GitHub Actions pipeline
```

Code size: ≈ 15,300 lines of application TypeScript/TSX (including ≈ 10,100 lines in the engine and its 11 domain packs) and ≈ 1,900 lines of tests.

---

## 8. Technology stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | **Next.js 16.5** (App Router, Route Handlers, Turbopack) | Pages, API and metadata in one project |
| UI runtime | **React 19** | Server components for `/b/[id]`; client components for the workspace and brief actions |
| Styling | **Tailwind CSS v4** + design tokens in `app/globals.css` | Navy `#0b1f3a`, brand blue `#1f5ae0`, tint `#e9effc`, surface `#f4f7fb`, line `#dde5f0` |
| Components | shadcn-style primitives built on `radix-ui`, icons from `lucide-react` | Accessible labels, visible focus rings |
| Language | **TypeScript 7** (strict) | `npm run typecheck` → `tsc --noEmit` |
| Validation | **Zod 4** | Request, engine, brief, codec and link schemas |
| Brief URL codec | **lz-string** | Compress-to-URI-safe-string of the brief JSON |
| PDF export | **jsPDF 4** | Multi-page A4 report generated in the browser; built-in fonts |
| Share-link storage | **Neon Postgres** (Vercel Marketplace integration) + **Drizzle ORM 0.45** + `pg` | Single table `public.brief_links` |
| Fonts | **Sora** (headings) + **Inter** (body) via `next/font` | Self-hosted by Next.js |
| Unit / integration tests | **Vitest 5** | 10 suites, 129 tests |
| End-to-end tests | **Playwright** (Chromium) | 4 specs, 11 tests against the production build |
| CI | **GitHub Actions** | `.github/workflows/ci.yml` |
| Hosting | **Vercel** (Node.js runtime for API routes and `/b/[id]`) | Project `reqclarify`, region `iad1` |

No paid API is required for anything in the product. No AI provider key is read anywhere; brief content is never sent to a third party.

---

## 9. Database design

Storage is used for one thing only: **opt-in short share links**. Everything else (draft, brief, exports) lives in the browser or in the URL.

### Table `public.brief_links`

```sql
CREATE TABLE public.brief_links (
  id          text PRIMARY KEY,              -- 12-char base64url, 9 random bytes = 72 bits of entropy
  payload     text NOT NULL,                 -- the brief, LZ-compressed exactly like the ?d= URL parameter
  domain_id   text NOT NULL,                 -- e.g. 'home-automation', 'healthcare'
  title       text NOT NULL,                 -- brief title, truncated to 200 characters for listing
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL           -- now() + 180 days
);

CREATE INDEX brief_links_expires_at_idx ON public.brief_links (expires_at);
```

### Design rules

- **Opaque, unguessable ids.** `randomBytes(9).toString("base64url")` → 12 characters, 72 bits. Ids are validated against `^[A-Za-z0-9_-]{12}$` **before any query runs**; anything else resolves to `missing` without touching the database.
- **The stored payload is the same compressed brief used in `?d=`.** On read it is decoded through `decodeBrief()` and schema-checked against the brief schema, so a corrupted or tampered row renders the “incomplete” state instead of unsafe content.
- **Expiry is checked at read time.** Rows with `expires_at <= now()` return `{ status: "expired" }` and render a dedicated expired page. Expired rows remain until pruned with `DELETE FROM public.brief_links WHERE expires_at < now();`.
- **Access is link-based.** Anyone with the link can open the brief (stated in the UI: *“anyone with it can open this brief”*). Links are not indexed: `robots.txt` disallows `/b/`, `/brief`, `/workspace` and `/api/`. There are no accounts or per-user listings.
- **Lazy connection.** `lib/db/index.ts` creates the `pg` pool only when `DATABASE_URL` is set; `DatabaseNotConfiguredError` is translated into `503 storage_unavailable`. The product works without a database.
- **No credentials in code.** `DATABASE_URL` is provided by the Neon integration on Vercel; `pg` is kept external in the server bundle (`serverExternalPackages`).

### Share-link lifecycle

```
POST /api/links { encoded }                     →  201 { id, path: "/b/<id>", expiresAt }
                                                  400 invalid_brief (undecodable / schema-invalid)
                                                  413 body too large · 429 rate limited
                                                  503 storage_unavailable · 500 link_failed

GET  /b/<id>   → found        → render <BriefDocument> + share box
               → expired      → "This share link has expired"
               → missing      → "This brief link is incomplete"   (unknown or malformed id)
               → unavailable  → "Share links are not available right now"
```

---

## 10. API details

All API routes:

- return `Cache-Control: no-store`;
- cap the JSON body size (`413` when exceeded): 64 KB for `/api/analyze` and `/api/brief`, 200 KB for `/api/links`;
- apply a per-client, per-route, in-memory fixed-window rate limit → `429` with `Retry-After`;
- validate the request body with Zod → `400` with `{ error, message, issues? }`;
- return `{ error, message }` on failure with status `400`, `413`, `429`, `500` or `503`.

| Endpoint | Rate limit | Request body | Success response |
| --- | --- | --- | --- |
| `POST /api/analyze` | 60 / minute | `{ "input": "string (20–2000 chars)", "answers"?: { "<questionId>": Answer } }` | `200 { analysis, questions }` |
| `POST /api/brief` | 30 / minute | `{ "input": "string (20–2000 chars)", "answers": { "<questionId>": Answer } }` | `200 { encoded }` |
| `POST /api/links` | 12 / minute | `{ "encoded": "string (1–120000 chars)" }` | `201 { id, path, expiresAt }` |

**Answer shapes** (`Answer` is validated against the question’s own option allow-list):

```jsonc
{ "kind": "choice", "values": ["auto-cutoff", "live-level"], "other": "optional custom text ≤ 280" }
{ "kind": "text",   "value": "custom answer ≤ 280" }
{ "kind": "skipped" }
```

**`/api/analyze` response (abridged, real production output for a clinic request)**

```jsonc
{
  "analysis": {
    "input": "We need an app for our clinic to manage patient appointments and records",
    "wordCount": 13,
    "specificity": "vague",
    "domain": { "id": "healthcare", "label": "Healthcare", "confidence": 0.96,
                "matchedSignals": ["clinic or hospital", "patients"], "ambiguous": false },
    "platform": { "id": "web-app", "label": "Web application", "noun": "web app" },
    "features": [ { "id": "appointments", "name": "Appointment scheduling", "position": 48 } ],
    "findings": [ { "id": "overview", "status": "found", "confidence": 0.9, "summary": "…" } ]
  },
  "questions": [ { "id": "q-hc-…", "prompt": "…", "options": [ … ], "dimension": "…", "why": "…" } ]
}
```

**Error catalogue**

| Status | `error` | When |
| --- | --- | --- |
| `400` | `validation_error` | Body is not JSON, missing or out-of-range fields, too many answers, invalid answer shape |
| `400` | `invalid_brief` | `/api/links` received a string that does not decode to a schema-valid brief |
| `413` | `payload_too_large` | JSON body exceeds the route’s byte cap |
| `429` | `rate_limited` | Client exceeded the route budget (response includes `Retry-After`) |
| `503` | `engine_unavailable` | `REQCLARIFY_ENGINE=ai` selects the unimplemented AI stub |
| `503` | `storage_unavailable` | `DATABASE_URL` is not configured (share links only) |
| `500` | `analysis_failed` / `brief_failed` / `link_failed` | Unexpected server error — message is generic, details are logged server-side |

**Limits** (`lib/engine/limits.ts`): input 20–2,000 characters · custom “Something else” 280 · question text 600 · base questions 7 · follow-ups 2 · open questions 10 · encoded brief 120,000.

---

## 11. Domain discovery and clarification logic

All engine code lives in `lib/engine/` and is deterministic. The same request and answers always produce the same questions and brief.

```
input
  ├─ normalize → word count → specificity (vague / partial / detailed)
  ├─ detectDomain()          weighted, word-bounded signals → domain + confidence + evidence
  ├─ extractEntities()       domain-specific named items (e.g. appliances: lights, fans)
  ├─ detectFeatures()        capability patterns → FeatureSignal[]
  ├─ parseConstraints()      timeline, budget, team, tech, compliance, hardware, connectivity, safety
  ├─ detectPlatform()        web app, mobile app, internal tool, website, API, automation
  ├─ detectAudiences()       named user groups
  └─ findings[]              one status per requirement dimension (found / partial / missing)
        ↓
  buildQuestions(analysis, answers)
        ├─ domain question bank filtered by `when(ctx)` (gaps + answer-driven follow-ups)
        ├─ ranked by priority, then ordered like a conversation
        └─ budget: 7 base questions + up to 2 follow-ups (a discovery question uses neither)
        ↓
  buildBrief({ analysis, questions, answers })
        ├─ resolveAnswers()   answers validated against each question's own options
        ├─ domain answer maps → functional / non-functional / users / tech / integrations / constraints
        ├─ assumptions + open questions for anything unanswered
        └─ completeness score per dimension, with sources
```

### The 10 requirement dimensions

| # | Dimension | Brief section |
| --- | --- | --- |
| 1 | Project overview | 01 Project overview |
| 2 | Problem statement | 02 Problem statement |
| 3 | Target users | 03 Target users |
| 4 | Functional requirements | 04 Functional requirements (`FR-xx`) |
| 5 | Non-functional requirements | 05 Non-functional requirements (`NFR-xx`) |
| 6 | Platform and technology | 06 Technology & integrations |
| 7 | Constraints | 07 Constraints |
| 8 | Integrations and dependencies | 06 Technology & integrations |
| 9 | Success measures | 09 Success metrics (`SM-xx`) |
| 10 | Expected outcomes | 08 Expected outcomes |

Each dimension is reported as **found**, **partial** or **missing** in the analysis panel, and has a fallback assumption and a fallback open question used when it is still unanswered at brief time. Section 10 collects the assumptions and section 11 the open questions; section 12 is the completeness summary.

### Domains and question banks

Ten scored domains plus a general fallback — **94 questions** in total, each with its own options, hints, answer maps and follow-up predicates.

| Domain id | Label | Typical requests | Questions |
| --- | --- | --- | --- |
| `home-automation` | Home automation | smart home, appliance control, water tank monitoring | 11 |
| `healthcare` | Healthcare | clinics, hospitals, patient records, appointments | 9 |
| `ecommerce` | E-commerce | online stores, carts, payments, fulfilment | 9 |
| `education` | Education | schools, courses, assignments, attendance | 9 |
| `software` | Software development | issue tracking, code review, CI/CD, releases | 7 |
| `food-delivery` | Food delivery | restaurants, menus, orders, riders, tracking | 8 |
| `agriculture` | Agriculture & IoT monitoring | soil sensors, irrigation, farm dashboards | 10 |
| `finance` | Personal finance | expenses, budgets, savings goals, reports | 8 |
| `recruitment` | Recruitment & hiring | job postings, applications, interviews | 8 |
| `social` | Social networking | profiles, posts, follows, messaging | 8 |
| `general` | General project | anything that does not clearly match a scored domain | 7 |

Each domain defines: signals, features, baseline non-functional requirements, metrics, constraints, audience, a question bank with question-specific options, answer maps that turn option values into requirements, and text builders for the problem statement, outcome and title.

### Domain discovery and confidence

`detectDomain()` scores every scored domain with weighted, word-bounded signals and then decides how sure it is:

| Result | Rule | What happens |
| --- | --- | --- |
| **Settled** | best score ≥ 10, or leads the runner-up by ≥ 2 points | Questions go straight to that domain |
| **Close call** | two domains within 2 points and the leader is below 10 — e.g. *“A pharmacy app where patients order medicine with a cart and checkout”* → healthcare 6, e-commerce 5 | Flagged `ambiguous` with ranked candidates |
| **Loose match** | a single domain scores between 2 and 3.5 — e.g. *“a news website where readers can leave comments”* → social 2 | Worth confirming instead of guessing |
| **General** | nothing meaningful matched, or several domains scored below 2 | General domain questions |

When the result is ambiguous, `buildQuestions()` prepends a **domain discovery question** (`q-domain`) listing the candidate domains with descriptions plus *“Something else”*. It is marked `discovery`, so it does not consume the 7-question base budget or the 2 follow-up slots. The answer is read back by `domainHintFromAnswers()`, and the engine re-runs `analyzeInput(input, { domainHint })`: features, entities, questions and the final brief are all recomputed for the chosen domain. The analysis panel explains why the question is being asked. A skipped discovery question falls back to the provisional leader and leaves the uncertainty in the open questions. The pick itself never leaks into the brief as a requirement.

### Follow-up intelligence

A question marked `followUp` appears only after the answer it depends on is given. `buildQuestions(analysis, answers)` collects the option values already chosen, and follow-up predicates read them with `ctx.picked(field, …values)`.

| Domain | Trigger answer | Follow-up asks about |
| --- | --- | --- |
| Home automation | *Stop the motor automatically* | Ultrasonic / float sensing, tank-full alert, low-water alert, automatic motor control |
| E-commerce | *Debit or credit card* | Hosted gateway, transaction confirmation, receipts, refund handling, retry |
| Food delivery | *Live order tracking* | Live map, status timeline, ETA, rider contact |
| Agriculture | *Water tank or source level* | Ultrasonic sensing, float switch, pressure sensor, alerts, motor control |
| Finance | *Bills and due dates* | Reminder channel |
| Recruitment | *Interview scheduling* | Self-scheduling, calendar sync, video links |
| Social | *Direct messaging* | Read receipts, attachments, group chat, mute/block, search |

Follow-ups are added on top of the base question budget so they never push out a core question such as constraints. In the verified production run, the home-automation request produced 8 questions — 7 base + 1 answer-driven follow-up (*“How should the tank level be sensed and acted on?”*).

### Cross-domain isolation

The engine never recycles an option across domains. The regression suite asserts, for example:

- no e-commerce options (cart, checkout, payment gateway) in the home-automation flow,
- no payments, bookings, partners or suppliers for a home-automation brief,
- no patient records or appointment scheduling in an e-commerce brief,
- sensor / tank-level questions for agriculture requests.

### Honesty and traceability rules

- Nothing is presented as a user requirement unless the user said it. Every item carries a source: `input`, `answer`, `inferred` or `assumed`.
- Baseline non-functional requirements and proposed technology are tagged `assumed` and listed under Assumptions.
- Unanswered dimensions become **open questions**, not invented facts.
- The AI engine stub returns an error instead of fabricating an analysis.
- Answer values are validated against the options of the question they answer, so tampered payloads cannot inject requirements.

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

To add a model: implement those two methods in `lib/engine/ai-engine.ts`, validate its output with `clarificationPlanSchema` and `briefSchema`, register it in `lib/engine/engine.ts` (already stubbed), and set `REQCLARIFY_ENGINE=ai`. No UI, route or export code needs to change.

---

## 12. Security and reliability measures

| Area | Measure | Where |
| --- | --- | --- |
| Input validation | Zod schemas on every request body, engine output, brief payload, decoded URL and link response | `lib/engine/schemas.ts`, route handlers |
| Length and shape limits | 20–2,000-character request · ≤ 280-character custom answers · bounded answer counts · answer values restricted to the question’s own options | `lib/engine/limits.ts`, `lib/engine/questions.ts` |
| Request size caps | JSON body byte cap → `413` (`64 KB`; `200 KB` for `/api/links`) | `lib/api.ts` |
| Abuse and burst protection | Per-client, per-route fixed-window rate limits → `429` + `Retry-After` (60 / 30 / 12 per minute) | `lib/rate-limit.ts` |
| Tamper resistance | Answers re-validated server-side; tampered values are ignored rather than mapped into requirements; stored link payloads schema-checked on read | `brief-builder.ts`, `brief-codec.ts` |
| Share-link ids | 72-bit random ids, strict pattern check before any query, expiry enforced on read | `lib/brief-links.ts` |
| Shell / injection safety | No dynamic SQL: Drizzle parameterised queries only; no `eval`, no user-controlled HTML rendering | `lib/db`, components |
| Secret handling | Only `DATABASE_URL` (and optional `REQCLARIFY_ENGINE`) are read; secrets come from Vercel environment variables, never from code; API error messages are generic and details are logged server-side | `lib/db/index.ts`, route handlers |
| Transport / browser hardening | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Strict-Transport-Security`, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` | `next.config.ts` |
| Caching | `Cache-Control: no-store` on every API response | route handlers |
| Crawler rules | `robots.txt` disallows `/api/`, `/b/`, `/brief`, `/workspace` | `app/robots.ts` |
| Graceful failure | Dedicated states for engine unavailable (`503`), storage unavailable (`503`), invalid brief (`400`), rate limited (`429`), oversized body (`413`), expired / unknown / malformed links, PDF generation error, clipboard blocked | route handlers, `components/brief/*` |
| Offline-tolerant core | No database → whole workflow still works; brief lives in the URL | `lib/brief-codec.ts` |
| Draft safety | Draft autosave in the browser, restored after refresh, cleared when the brief is generated | `lib/draft-storage.ts` |
| Accessibility | Semantic landmarks, labelled regions (`aria-labelledby`), labelled inputs, visible focus rings, `role="status"` / `role="alert"` live regions for export and share states, keyboard-operable option cards | components |

---

## 13. Testing strategy and verified results

### Test pyramid

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit / integration | Vitest (10 suites) | Engine correctness per domain, domain discovery, answer mapping, traceability, brief generation, exports, PDF layout, API hardening, share links, regression scenarios, fuzz |
| End-to-end | Playwright (4 specs, Chromium) | Real browser flows against the production build: landing → workspace → clarification → brief; downloads of JSON / Markdown / PDF; ambiguous-domain pick; skip-all; validation message; share-link creation, reopening, unknown, expired and invalid payloads; phone viewport |
| Live production walkthrough | `scripts/verify-production.mjs` | 28 checks on https://reqclarify.vercel.app including clipboard copy, share link creation/reopen/expiry, exports, ambiguous-domain flow, overflow checks at 390 / 768 / 1440 px, failed-request and console-error checks |
| CI | GitHub Actions | `npm ci` → `typecheck` → Vitest → production build → Playwright against `next start` on every push to `main`, every PR, and manual dispatch |

### Vitest suites (129 tests)

| Suite | Tests | What it covers |
| --- | --- | --- |
| `tests/regression-scenarios.test.ts` | 57 | The 10 mandated project scenarios: domain detection, question relevance, option relevance, cross-domain option bans, answer mapping, follow-up questions, no duplicate questions, tampered answers, PDF render per scenario |
| `tests/engine-domains.test.ts` | 15 | Per-domain detection, requirements, metrics and question relevance |
| `tests/api-hardening.test.ts` | 12 | Rate limiter windows, budgets, `429` + `Retry-After`; body cap `413`; malformed and empty bodies `400`; validation error shapes |
| `tests/domain-discovery.test.ts` | 10 | Ambiguous and loose-match detection, the discovery question (first, not counted against the base budget), re-analysis from the picked domain, “Something else” → general, invalid domain values ignored, brief built from the picked domain, skipped discovery, pick never leaking into the brief |
| `tests/home-automation-regression.test.ts` | 9 | The original v1 home-automation brief keeps working and stays free of unrelated content |
| `tests/brief-links.test.ts` | 8 (3 need `DATABASE_URL`) | Link id format and uniqueness, malformed ids rejected without a query, encode/decode round trip, “unavailable” without a database, create / lookup, expiry, missing and corrupted payloads |
| `tests/pdf.test.ts` | 8 | PDF report sections, pagination, text overflow, encoding |
| `tests/brief.test.ts` | 5 | Answer → requirement mapping, traceability, skipped questions, tamper resistance, Markdown / JSON export |
| `tests/robustness-fuzz.test.ts` | 3 | Every sample across six answer patterns, extreme inputs (emoji, CJK, 2,000 characters, control characters), tampered and oversized answer payloads, URL encoding limits |
| `tests/download.test.ts` | 2 | Download helper and filename handling |
| **Total** | **129** | |

### Playwright specs (11 tests)

| Spec | Tests | What it covers |
| --- | --- | --- |
| `e2e/clarify-flow.spec.ts` | 4 | Home-automation request → every question answered → brief; JSON, Markdown and PDF downloads validated; content checked for the right requirements and no cross-domain leakage; ambiguous pharmacy request → domain picker → e-commerce brief; skipping every question leaves open questions; too-short input shows the validation message |
| `e2e/landing.spec.ts` | 2 | Landing page renders and routes into the workspace; fits a 360 px phone screen without horizontal scrolling |
| `e2e/share-link.spec.ts` | 4 | Create a share link, open `/b/<id>` in a second tab and confirm the same brief; unknown / malformed link states; expired state for an old link; invalid payloads rejected by `/api/links` — skipped with a clear message when `DATABASE_URL` is absent |
| `e2e/mobile.spec.ts` | 1 | Home → workspace → brief at a 375×720 touch viewport with no horizontal overflow and tappable primary actions |

### Verified results (31 December 2026)

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **Passed** — no errors |
| Unit / integration (local, with `DATABASE_URL`) | `npm test` | **129 passed / 129** across 10 files (≈ 1.6 s) |
| Production build | `npm run build` | **Passed** — Next.js 16.5.3, 8 routes + static assets |
| End-to-end (local, with `DATABASE_URL`) | `npm run test:e2e` | **11 passed / 11** (≈ 24.7 s) on `next start` at `:3100` |
| GitHub Actions CI on `6268277` | run `52923163076` | **Success** — typecheck ✓, Vitest **126 passed / 3 skipped**, build ✓, Playwright **7 passed / 4 skipped** (skips are the database-dependent specs — the `DATABASE_URL` repository secret is not configured; see `VERIFICATION.md`) |
| Live production walkthrough | `npm run verify:production` | **28 passed / 0 failed** against https://reqclarify.vercel.app |
| Production headers | `curl -I https://reqclarify.vercel.app/` | `200`; `strict-transport-security`, `x-content-type-options`, `x-frame-options`, `referrer-policy`, `permissions-policy`, `x-vercel-cache: HIT` |
| Production API | `POST /api/analyze`, `POST /api/links` | `200` with analysis; `400 invalid_brief` on an undecodable payload |

**What the 28 production checks covered:** landing page loads; no horizontal overflow at 1440 px; too-short request shows the validation message; home-automation request classified as *Home automation* with evidence; clarify step asks a domain-relevant question; Describe → Clarify → Brief completes; an answer-driven follow-up question appears; the brief renders with the original request and requirements; Markdown, JSON and PDF exports download (valid JSON `domain.id = home-automation`; 80 KB real PDF); share link created (12-character id, e.g. `/b/3ThIjVr-q7yf`); **Copy link** copies the URL to the clipboard; expiry date shown; shared link reopens the identical brief; unknown link shows the incomplete state; expired link shows the expired state; ambiguous request asks *“Which of these is closest to what you want to build?”* with Healthcare / E-commerce / Something else; picking E-commerce re-analyses and switches the questions; mobile landing / clarify / brief complete with no horizontal overflow at 390 px; tablet workspace has no horizontal overflow at 768 px; no failed network requests; no JavaScript console errors.

### Manual QA checklist (performed on the deployed build)

1. Landing page → *Start a brief* → Describe page.
2. Empty input, 10-character input, 2,001-character input → clear validation messages.
3. Submit a home automation request → questions and options are home-automation specific.
4. Answer “Stop the motor automatically” → tank sensing follow-up appears.
5. Submit “a pharmacy app where patients order medicine with a cart and checkout” → first question asks which domain fits; pick E-commerce → analysis panel and questions switch to e-commerce.
6. Refresh mid-clarification → draft and question restored.
7. Finish → brief opens, section contents match the answers.
8. Create a share link → open it in a new tab → same brief, link visible; open a made-up `/b/...` id and `/brief?d=nonsense` → clear “incomplete” state.
9. Download PDF, Markdown, JSON; copy Markdown and the share link.
10. Repeat at 360 px, 390 px, 768 px, 1024 px, 1440 px and 1920 px widths.

The exact outputs of the automated runs are recorded in [`VERIFICATION.md`](./VERIFICATION.md) and [`verification/production-report.json`](./verification/production-report.json).

---

## 14. Screenshots of the working application

All screenshots were captured from the live production site (https://reqclarify.vercel.app) on 31 December 2026 by `scripts/verify-production.mjs`. Desktop images are 1440×900 at 1.5× density; mobile images are 390×844 at 2× density.

### Landing page

![ReqClarify landing page](screenshots/01-landing-desktop.png)

*The hero composer lets a visitor type a request — or pick one of six examples — and go straight into the workspace.*

### Step 1 — Describe

![Describe step](screenshots/02-describe-step.png)

*A single large input with a 2,000-character counter, guidance on what is worth including, and a clear “what happens next” explanation.*

### Step 2 — Clarify

![Clarify step with question-specific options](screenshots/03-clarify-question.png)

*The analysis panel (left) shows the detected domain with evidence and the found / partial / missing dimensions. The question card (right) shows progress, the dimension label, options that belong to this domain, and “Why we ask”.*

![Follow-up question driven by an earlier answer](screenshots/04-followup-question.png)

*A follow-up question: after choosing “Stop the motor automatically”, the engine adds a question about how the tank level should be sensed and acted on.*

### Domain discovery for ambiguous requests

![Domain discovery question](screenshots/11-domain-discovery.png)

*“A pharmacy app where patients order medicine with a cart and checkout” fits both Healthcare and E-commerce. The first question asks which one applies instead of guessing.*

![Questions after the domain pick](screenshots/12-domain-switched.png)

*Once E-commerce is chosen, the analysis panel and questions switch to e-commerce in place.*

### Step 3 — Brief

![Brief page](screenshots/05-brief-top.png)

*The brief page: export and share actions, share-link box with expiry date, “On this page” navigation, and the twelve numbered sections.*

![Requirement list with sources](screenshots/06-brief-requirements.png)

*Every requirement has an ID, a title, a description, a trace line and a source tag (From your input / From your answer / Inferred by engine / Assumed).*

### Share links

![Share link ready](screenshots/07-share-link-ready.png)

*A short, unguessable link is created and copied to the clipboard; the expiry date is shown in plain language.*

![Shared brief reopened](screenshots/08-shared-brief.png)

*Opening `/b/<id>` shows the identical brief with the permanent share URL.*

![Unknown share link](screenshots/09-link-unknown.png)

*An unknown or malformed link shows a clear “incomplete” state with a way back.*

![Expired share link](screenshots/10-link-expired.png)

*A link past its 180-day lifetime shows the dedicated expired state.*

### Mobile (390×844)

| Landing | Clarify | Brief |
| --- | --- | --- |
| ![Mobile landing](screenshots/13-mobile-landing.png) | ![Mobile clarify](screenshots/14-mobile-clarify.png) | ![Mobile brief](screenshots/15-mobile-brief.png) |

*No horizontal overflow at 390 px; primary actions remain tappable; the analysis panel and question card stack cleanly.*

---

## 15. Known limitations

- **Rule-based matching only.** Domain detection uses weighted keyword signals with a discovery question covering ambiguous or loose matches. A request that names none of the domain keywords falls back to the general domain, which asks broader questions instead of guessing.
- **No accounts or saved history.** Briefs are not listed anywhere. A share link is opt-in, stores only the generated brief, is unguessable but not access-controlled (anyone with the link can open it), and expires after 180 days. Expired rows stay in the table until pruned.
- **The domain-discovery question is a fixed-choice pick**, not free-form intent detection: if none of the candidates fit, “Something else” falls back to the general domain.
- **Rate limits are per instance.** The limiter keeps counters in process memory, which protects an instance from bursts and loops but is not a global quota across serverless instances. A shared store (e.g. Upstash Redis) would be needed for hard limits.
- **PDF styling is fixed.** The report uses built-in PDF fonts (no custom web fonts) so it renders identically everywhere.
- **English only.** Patterns, labels and generated text are English.
- **Ten scored domains cover common requests**, not every industry; anything else uses the general domain.
- **Draft storage is per browser** and cleared when the brief is generated.
- **No Content-Security-Policy header yet.** The current headers cover sniffing, referrer, HSTS, framing and permissions; a CSP should be rolled out in report-only mode first (Next.js emits inline hydration scripts, so a nonce-based `script-src` is the proper fix).
- **`DATABASE_URL` is not yet set as a GitHub repository secret**, so CI reports the 3 database-dependent unit tests and 4 share-link E2E tests as skipped; they pass locally and the deployed app has the database connected. Adding the secret is a two-minute, no-code step (see `VERIFICATION.md`).
- **Screenshots and verification reflect production commit `6268277`.** The documentation branch additionally adds the app icon, `robots.txt`, `sitemap.xml` and a CI availability notice; those are verified on the local production build and take effect on the live site after merge and deploy.

---

## 16. Future roadmap

1. **Model-backed engine (opt-in).** Implement `lib/engine/ai-engine.ts` against the existing `ClarificationEngine` contract and schemas to handle requests no domain matches, keeping the rule engine as the default and the source tagging unchanged. The UI would state which engine produced the brief.
2. **More domains from real requests:** logistics, real estate, HR, events, nonprofit case management.
3. **Accounts and saved briefs** on top of `brief_links`, so teams can revisit, compare and manage their briefs while keeping one-off share links for guests.
4. **Brief editing and re-clarification.** Edit a requirement in the brief and ask a targeted follow-up for just that section.
5. **Collaboration.** Comments on requirements, owners, and export to Jira / Linear / GitHub issues.
6. **More delivery integrations:** Slack / Teams sharing, DOCX export alongside PDF and Markdown, and custom PDF branding for agencies.
7. **Accessibility and internationalisation.** Localisation for non-English requests and automated axe checks in CI.
8. **Operational hardening.** Shared rate-limit store, nonce-based CSP (report-only first), scheduled pruning of expired link rows, and uptime checks.

---

## 17. Appendix — release history and evidence

| Commit | Date (UTC) | Summary |
| --- | --- | --- |
| `5d9a78f` | 31 Dec 2026 | Build ReqClarify: requirement clarification workspace with rule-based brief engine (original MVP) |
| `773e24f` | 31 Dec 2026 | Upgrade requirement engine with domain-aware analysis and PDF report |
| `d2d7292` | 31 Dec 2026 | Add five domain packs, answer-driven follow-ups, and audit fixes |
| `6268277` | 31 Dec 2026 | Add share links, domain discovery, API hardening, and E2E/CI coverage **(verified production deployment)** |
| _this branch_ | 31 Dec 2026 | Final submission package: documentation, product PDF, screenshots, production verification script, app icon / robots / sitemap, CI secret notice |

**Evidence sources**

- GitHub Actions run `52923163076` on `6268277` — conclusion: `success` (CI workflow).
- [`verification/production-report.json`](./verification/production-report.json) — 28 checks against https://reqclarify.vercel.app, 0 failed.
- Local runs on 31 Dec 2026 — `tsc --noEmit` clean, 129/129 Vitest, `next build` clean, 11/11 Playwright.
- Vercel project `reqclarify` (`prj_Yl3A7Xr7ayxizwF3zgL4lWp9jtpR`, region `iad1`) — `DATABASE_URL` configured for Production, Preview and Development.

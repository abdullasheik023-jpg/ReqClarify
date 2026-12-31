# ReqClarify — Final Submission Details (copy-ready)

BuildWithBold Hackathon · Round 2 · submitted 31 December 2026

---

## 1. Project name

**ReqClarify** — Turn a vague request into a brief your team can build.

## 2. Live project URL

https://reqclarify.vercel.app

## 3. GitHub repository URL

https://github.com/abdullasheik023-jpg/ReqClarify

---

## 4. Problem solved

Most project ideas arrive as one loose sentence — “We need an app for our clinic” or “I want a home automation system that monitors the water tank.” Teams start building before the gaps are found, so missing requirements surface late, during development or after launch, when they are expensive to fix. Generic questionnaires make it worse: they ask the same questions for every idea (payments and product reviews for a home-automation project), users lose trust, and the answers never make it back into the brief. ReqClarify finds the gaps in the specific request, asks questions that only make sense for that project, and carries every answer into a traceable brief.

## 5. Solution description

ReqClarify is a three-step web workspace — **Describe → Clarify → Brief**:

1. **Describe.** The user writes the project idea in one paragraph (or loads an example). The request is validated (20–2,000 characters).
2. **Clarify.** A deterministic, domain-aware rule engine analyses what was actually written and shows which of 10 requirement dimensions are found, partial or missing. It then asks a short set of questions — at most 7, plus up to 2 answer-driven follow-ups — using the question bank of the detected domain (11 domains, 94 questions). Each question has its own options, a “Why we ask” explanation, a custom answer, and a skip. If the request could fit more than one domain, the first question asks which one applies and re-analyses the request in place.
3. **Brief.** ReqClarify assembles a 12-section project brief in which every requirement carries an ID, a trace line and a source tag (`input`, `answer`, `inferred` or `assumed`). Unanswered dimensions become open questions, not invented facts. The brief can be copied, exported as Markdown, JSON or a multi-page PDF report, or published behind a short, unguessable share link that expires after 180 days.

The engine is transparent and deterministic — no AI model is connected, and the product says so in the UI. An AI engine can be added later behind the existing `ClarificationEngine` interface without changing the UI, routes or exports.

## 6. Complete feature list

**Describe**
- Landing-page hero composer and a six-example gallery
- Validation with specific messages (empty, under 20 characters, over 2,000 characters)
- Draft autosave and resume after refresh

**Clarify**
- Requirement analysis panel: specificity label, detected domain with confidence and evidence, 10 dimensions marked found / partial / missing
- Domain discovery question for ambiguous or loose matches, with in-place re-analysis from the chosen domain
- Question-specific options (single-select, multi-select, custom “Something else”, skip) — never recycled across domains
- Answer-driven follow-up questions
- “Why we ask” explanation, progress indicator, previous / next navigation, edit request, start over

**Brief**
- 12 numbered sections: overview, problem statement, target users, functional requirements (`FR-xx`), non-functional requirements (`NFR-xx`), technology & integrations, constraints, expected outcomes, success metrics (`SM-xx`), assumptions, open questions, completeness summary
- Per-item source tag and trace line back to the request or answer
- PDF report download (real multi-page A4 document with cover page, 13 sections, page numbers, header/footer)
- Markdown download, JSON download (schema `version: 2`), copy Markdown, print-friendly view
- Short share link (`/b/<12-char id>`, 180-day expiry) with copy button and expiry date
- Dedicated states for expired, unknown / malformed and storage-unavailable links

**Engineering**
- Next.js 16 App Router, React 19, TypeScript strict, Tailwind CSS v4, Zod 4
- Neon Postgres + Drizzle ORM for share links only; the product works without a database
- Hardened APIs: Zod validation, 64 KB / 200 KB body caps (`413`), per-client rate limits (`429` + `Retry-After`), `Cache-Control: no-store`
- Security headers (nosniff, referrer policy, HSTS, frame options, permissions policy), app icon, `robots.txt`, `sitemap.xml`
- 129 Vitest tests, 11 Playwright end-to-end tests, GitHub Actions CI
- Responsive layouts verified at 390 px, 768 px and 1440 px with automated overflow checks

## 7. Technical architecture and implementation summary

- **Frontend:** Next.js App Router pages — `/` (landing), `/workspace` (Describe + Clarify client flow), `/brief` (decoded brief), `/b/[id]` (server-rendered shared brief). Tailwind v4 design tokens, shadcn-style primitives, Sora + Inter fonts. Draft autosave, clipboard, jsPDF export and lz-string URL codec all run in the browser.
- **API (Route Handlers):** `POST /api/analyze` (60 req/min) → `{ analysis, questions }`; `POST /api/brief` (30 req/min) → `{ encoded }`; `POST /api/links` (12 req/min) → `{ id, path, expiresAt }`. Every route validates input and output with Zod, caps the body size, rate-limits per client and returns `Cache-Control: no-store`.
- **Engine (`lib/engine/`):** pure, deterministic TypeScript. Pipeline: normalize → `detectDomain()` (weighted, word-bounded signals → domain, confidence, evidence, ambiguity) → extract entities, features, constraints, platform, audiences → findings per dimension → `buildQuestions()` (domain bank filtered by gaps and previous answers, ranked, 7 base + 2 follow-ups, discovery question excluded from the budget) → `buildBrief()` (answers validated against each question’s options, domain answer maps → requirements, assumptions and open questions for gaps, completeness per dimension). `ClarificationEngine` interface + registry (`REQCLARIFY_ENGINE`); AI stub returns `503 engine_unavailable` rather than fabricating output.
- **Data:** a brief travels compressed in its own URL (`?d=`, LZ-string, schema-validated on read). Opt-in share links are stored in Neon Postgres table `public.brief_links (id, payload, domain_id, title, created_at, expires_at)` — id = 9 random bytes → 12-char base64url (72 bits), TTL 180 days, strict id-pattern check before any query, schema check on read.
- **Hosting:** Vercel (project `reqclarify`, Node.js runtime for API routes and `/b/[id]`, Neon integration provides `DATABASE_URL`); GitHub repository connected to `main`.

## 8. Changes made from the original proposal

| Area | Original proposal (MVP) | What was delivered |
| --- | --- | --- |
| Clarification engine | “Transparent rule-based prototype first, with a clearly separated integration point for a future AI model” | Domain-aware rule engine v2: **10 scored domains + general** (from 1 generic flow), **94 domain-specific questions** with their own options and answer maps, weighted domain scoring with confidence/evidence/ambiguity, **domain discovery question** for ambiguous requests, **answer-driven follow-up questions**, 10-dimension gap analysis |
| Brief | 7 sections (overview, problem, target users, functional, non-functional, constraints, expected outcomes) | **12 numbered sections** (+ technology & integrations, success metrics, assumptions, open questions, completeness summary) with requirement IDs, per-item **source tags** (`input`/`answer`/`inferred`/`assumed`) and trace lines |
| Outputs | Copy or download the brief | Copy Markdown, download **Markdown, JSON**, and a **multi-page PDF final report** (cover page, 13 sections, page numbers, header/footer), print view, plus **short shareable links** (`/b/<id>` stored in Neon Postgres, 180-day expiry, expired/unknown states) |
| Question UX | Step-by-step clarification interface | Two-column workspace with live analysis panel, question-specific single/multi-select options, custom “Something else”, skip, “Why we ask”, follow-ups, draft autosave, edit request |
| Engineering | Next.js + TypeScript, reusable components, validation, error handling, no paid APIs | Added Next 16 / React 19 upgrades, Zod at every boundary, body caps, per-client rate limits, security headers, app icon / robots / sitemap, **129 Vitest + 11 Playwright tests**, **GitHub Actions CI**, and a 28-check production verification script |
| Documentation | (not specified) | 27 KB README + full `docs/` package (project documentation, verification log, submission details, quality audit, judge PDF, 16 production screenshots) |
| Bot/provider honesty | “Do not fake AI functionality” | No AI model connected; UI states it; AI stub returns an error instead of fabricating; engine contract ready for a future model |

No proposed item was removed. The “AI-powered” label in the original idea is deliberately not claimed — the proposal itself asked for a transparent rule-based prototype first, and the integration point is in place.

## 9. Testing details and results

Verified 31 December 2026:

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | Pass — no errors |
| Unit / integration | `npm test` (Vitest, local DB) | **129 / 129 passed** (10 suites) |
| Production build | `npm run build` | Pass (Next.js 16.5.3) |
| End-to-end | `npm run test:e2e` (Playwright, production build) | **11 / 11 passed** |
| GitHub Actions CI (`main`, run `52923163076`, commit `6268277`) | `.github/workflows/ci.yml` | **Success** — 126 passed / 3 skipped unit tests, 7 passed / 4 skipped E2E tests (the skips are the database-dependent specs: the `DATABASE_URL` repository secret is not configured yet) |
| Live production walkthrough | `npm run verify:production` | **28 / 28 checks passed** on https://reqclarify.vercel.app |

What is covered: 10 mandated regression scenarios and cross-domain leakage bans; domain discovery (ambiguous, loose match, re-analysis, “Something else”, skipped); follow-ups; answer mapping and tamper resistance; Markdown / JSON / PDF exports; API hardening (413, 429 + Retry-After, 400 shapes); share-link id format, round trip, create, reopen, expiry, corrupted payload; fuzz inputs (emoji, CJK, 2,000 chars, oversized answers); full browser flow incl. PDF/MD/JSON downloads; ambiguous pharmacy request → e-commerce brief; skip-all; validation message; share-link UI; unknown / expired links; mobile 375×720 and 360 px overflow checks. Production walkthrough adds clipboard copy, copy-link correctness, expiry date text, reopening, 390/768/1440 px overflow checks, and console/network error checks.

Not covered by CI yet: the 3 database unit tests and 4 share-link E2E tests are skipped in CI until `DATABASE_URL` is added as a repository secret (they pass locally and the production site has the database connected). Full evidence: `docs/VERIFICATION.md` and `docs/verification/production-report.json`.

## 10. Future roadmap

1. **Opt-in model-backed engine** behind the existing `ClarificationEngine` interface, keeping the rule engine as default and the source tagging unchanged.
2. **More domains** driven by real requests: logistics, real estate, HR, events, nonprofit case management.
3. **Accounts and saved briefs** so teams can revisit, compare and manage briefs (one-off sharing is already covered by short links).
4. **Brief editing and re-clarification** — edit a requirement and ask a targeted follow-up for just that section.
5. **Collaboration** — comment on requirements, assign owners, export to Jira / Linear / GitHub issues.
6. **More delivery options** — Slack / Teams sharing, DOCX export, custom PDF branding.
7. **Accessibility and internationalisation** — localisation for non-English requests and automated axe checks.
8. **Operational hardening** — shared rate-limit store, nonce-based CSP (report-only first), scheduled pruning of expired links, uptime checks.

---

### Quick facts for forms

| Field | Value |
| --- | --- |
| Project | ReqClarify |
| Live URL | https://reqclarify.vercel.app |
| Repository | https://github.com/abdullasheik023-jpg/ReqClarify |
| Tagline | Turn a vague request into a brief your team can build. |
| Category | Developer tools / Product & requirements management |
| Stack | Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Neon Postgres + Drizzle · Vitest · Playwright · Vercel |
| Engine | Rule-based engine v2 (`2.0.0`), deterministic, no AI model connected |
| Tests | 129 Vitest · 11 Playwright · 28 live production checks |
| Accounts required | None |
| Paid services | None |

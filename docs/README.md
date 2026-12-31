# ReqClarify — Documentation Package

Final Round 2 submission package for **ReqClarify** — a requirement-clarification workspace that turns vague project requests into traceable, buildable briefs.

| | |
| --- | --- |
| **Live product** | https://reqclarify.vercel.app |
| **Repository** | https://github.com/abdullasheik023-jpg/ReqClarify |
| **Verified production commit** | `6268277` — “Add share links, domain discovery, API hardening, and E2E/CI coverage” |
| **Engine** | Rule-based engine v2 (`2.0.0`) — deterministic, no AI model connected |
| **Package prepared** | 31 December 2026 |

## What is in this folder

| File | What it is for |
| --- | --- |
| [`ReqClarify-Product-Report.pdf`](./report/ReqClarify-Product-Report.pdf) | The judge-facing product report: executive summary, problem and solution, how it works, features, architecture diagram, implementation details, verification evidence, screenshots and roadmap. |
| [`PROJECT-DOCUMENTATION.md`](./PROJECT-DOCUMENTATION.md) | The complete written documentation: overview, problem, solution, users, features, workflow, architecture, stack, database, API, domain discovery logic, security, testing and verified results, screenshots, limitations and roadmap. |
| [`SUBMISSION.md`](./SUBMISSION.md) | Copy-ready submission details (project name, URLs, problem, solution, features, architecture, changes from the original proposal, testing, roadmap). |
| [`VERIFICATION.md`](./VERIFICATION.md) | Verification log: every command that was run, its result, the GitHub Actions CI run, the production walkthrough, and what is still pending (the `DATABASE_URL` repository secret). |
| [`QUALITY-AUDIT.md`](./QUALITY-AUDIT.md) | An honest internal estimate against the five evaluation categories, with the reasoning and the remaining gaps behind every score. |
| [`screenshots/`](./screenshots) | 16 screenshots captured from the live production site by `scripts/verify-production.mjs` (desktop, tablet checks, mobile). |
| [`verification/production-report.json`](./verification/production-report.json) | Machine-readable output of the production walkthrough: 28 checks, all passed. |
| [`report/report.html`](./report/report.html) | Source of the product PDF. Regenerate the PDF with `npm run build:report-pdf`. |

## Regenerating the evidence

```bash
npm run typecheck                      # TypeScript, no emit
npm test                               # 129 Vitest tests (3 share-link tests skip without DATABASE_URL)
npm run build                          # production build
npm run test:e2e                       # 11 Playwright tests against the production build on :3100
npm run verify:production              # 28 checks against https://reqclarify.vercel.app + fresh screenshots
npm run build:report-pdf               # rebuild docs/report/ReqClarify-Product-Report.pdf from report.html
```

`verify:production` inserts one already-expired share-link row to confirm the expired state and deletes it again; every other step only reads the site or creates one ordinary share link.

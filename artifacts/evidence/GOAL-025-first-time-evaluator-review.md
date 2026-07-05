# GOAL-025 First-Time Evaluator Review Evidence

## Status

- Status: prepared / human evaluator pending / run packet ready.
- Branch: `agent/GOAL-024-static-mvp-v1-closeout`.
- Roadmap phase: R1, first-time evaluator review.
- Scope: prove static MVP v1 product comprehension before any new feature work.
- Acceptance boundary: GOAL-024 Point acceptance and final token approval are recorded in `artifacts/evidence/GOAL-024-static-mvp-v1-closeout.md` and `docs/design-system/12_GOVERNANCE_CHECKLIST.md`. This file does not record human evaluator acceptance, final milestone acceptance, public demo approval, deployment approval, or source-control publication approval.

## Protocol

Use `quality/STATIC_MVP_FIRST_TIME_EVALUATOR_UX_REVIEW_CHECKLIST.md`.

Rules for the real evaluator pass:

- Do not explain the product before the evaluator speaks.
- Time-box the first pass to 2 minutes before giving hints.
- Record viewport, browser, date, evaluator role category, prior familiarity, target mode, route path used, and whether any hints were given.
- Record the evaluator's own words for product comprehension.
- Classify each issue as `accept`, `comprehension blocker`, `polish`, or `out-of-scope`.
- Automation, `npm run validate`, `check:gates`, screenshots, and scripted browser checks prove route health only. They do not close the R1 human evaluator gate.

## Required Evidence Fields

| Field | Value |
| --- | --- |
| Evaluator role | Pending real evaluator |
| Evaluator prior familiarity | Pending real evaluator |
| Date/time | Pending real evaluator |
| Browser | Pending real evaluator |
| Viewport | Pending real evaluator |
| Target mode | Pending real evaluator |
| Preflight result at session start | Pending real evaluator |
| Route path used | Pending real evaluator |
| Hints given before 2 minutes | Pending real evaluator |
| Run validity | Pending real evaluator |
| Invalid reason | Pending real evaluator |
| Unaided first-2-minute notes | Pending real evaluator |
| Post-2-minute follow-up notes | Pending real evaluator |
| Facilitator hints after 2 minutes | Pending real evaluator |
| Product comprehension summary | Pending real evaluator |
| Most confusing route or control | Pending real evaluator |
| First blocker noticed | Pending real evaluator |
| Fake-auth confusion | Pending real evaluator |
| Fake-AI confusion | Pending real evaluator |
| Fake-handoff/export confusion | Pending real evaluator |
| Screenshot captured | Pending real evaluator |
| Screenshot path | Pending real evaluator |
| Finding classification | Pending real evaluator |
| Recommendation | Pending real evaluator |

## Provisional Scripted Check

This is not a substitute for a human first-time evaluator. It exists only to make the route and boundary prerequisites reproducible before the evaluator session.

Initial Browser path:

- The in-app Browser was attempted for `apps/static-mvp/index.html`.
- Result: blocked by Browser URL policy for the local `file://` target.
- Per roadmap fallback handling, the first machine-check evidence used the local Playwright file test below.

Localhost Browser path:

- The in-app Browser loaded `http://127.0.0.1:4174/?fresh=r1-provisional-review-2`.
- Route walk: Landing -> Static Demo Entry -> Project Hub -> Project Initialize -> Workbench.
- Browser checks: title was `OpenClaw Cooperative Cockpit`, Landing showed `Continue to local demo`, Demo Entry exposed no-real-login/static boundary copy, Project Hub exposed `Mock last edited`, Project Initialize exposed `Static mock transcript`, and Workbench exposed Context, SpecGraph, Handoff Gates, Max Canvas, and no-AI/static guidance.
- Console health: 0 warning/error logs during the route walk.
- Screenshot evidence: `artifacts/evidence/GOAL-025-r1-provisional-workbench.png`; refreshed on 2026-06-20 after the repo-write boundary cleanup so it shows `Repo writes / Unavailable in app` rather than the superseded `Handoff only` label.

Provisional scripted classification:

- Product comprehension prerequisites: machine-visible copy is present for the local journey, static preview boundary, Workbench macro layers, gated Handoff, and no-real-AI/no-backend/no-file-writing claims.
- Human acceptance: not recorded. This scripted pass does not prove that a first-time human can understand the product in 2 minutes.
- R2 trigger: no conclusion is possible until the human pass runs.

Read-only advisory review:

- Business analyst audit: R1 evidence scaffold, facilitator script, and machine smoke coverage are prepared; the no-hints human evaluator fields must stay pending.
- Product red-team audit: no severe pre-human blocker should be fixed before the evaluator pass because pre-fixing copy would bias the gate. Main watch risks are term overload, too many journey choices before Workbench, and readiness possibly reading as unfinished rather than intentionally gated.
- Product red-team follow-up: the run packet was tightened to remove blocker-priming language, separate unaided scoring from post-2-minute diagnostics, accept natural-language equivalents instead of exact OpenClaw terms, and state that aided follow-ups cannot convert an unaided fail into a pass.
- Architecture blue-team follow-up: the run packet now has one canonical in-app-browser target, exact static-server setup command, machine preflight commands, privacy/data-minimization notes, invalid-run conditions, and explicit language that automation does not clear the R1 human gate.
- Decision: do not open R2 yet. Run the real evaluator pass first, then classify actual human findings.

Command:

```powershell
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line
```

Expected coverage:

- All twelve GOAL-021 route keys are present in the left-rail route DOM.
- Each route renders its expected primary title or boundary copy.
- The top-bar Handoff action remains visibly gated, click-responsive, and unavailable for export on every route in default state.
- `window.appState.handoffReady` remains `false` in default state.
- Clicking blocked Handoff explains the readiness gate, routes to Preview readiness, and writes no files.
- No remote HTTP/S requests are observed after loading `apps/static-mvp/index.html`.
- Demo Entry says there is no auth/API/model/file-write behavior.
- Workbench Mock local copilot says there are no AI calls, backend calls, or files written.

Playwright smoke result:

- Passed on 2026-06-16.
- Output summary: 8 passed across configured Playwright projects `vp-760`, `vp-1080`, `vp-1180`, and `vp-1280`.
- Sandbox note: the first sandboxed attempt failed before assertions because Playwright could not unlink `artifacts/evidence/design-system/visual/test-results/.last-run.json`; the same command passed outside the sandbox.

Latest verification after run-packet hardening:

- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` reported `WARN - V1 local machine readiness is prepared, but R1 human evaluator acceptance is pending`.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 8/8.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line`: passed, 52/52.
- In-app Browser rendered target check for `http://127.0.0.1:4174/?fresh=r1-human-evaluator`: page title `OpenClaw Cooperative Cockpit`, Landing content visible, `Continue to local demo` visible, static/local boundary text visible, no framework overlay text observed, and 0 warning/error console logs. The older screenshot attempt was later superseded by the refreshed `artifacts/evidence/GOAL-025-r1-provisional-workbench.png` captured from the current Workbench UI.
- Boundary: these are machine-only checks. They do not record or replace R1 human evaluator acceptance.

2026-06-19 Codex machine-proof refresh:

- Docs drift cleanup aligned `apps/README.md`, `OPERATING_WORKFLOW.md`, `docs/product/USER_MANUAL.md`, `docs/product/builder-enablement-os/20_ACCEPTANCE_CRITERIA.md`, and `apps/static-mvp/README.md` to the current twelve-route local journey, `COCKPIT-MVP-021`, and inspect-only review language.
- `artifacts/packages/openclaw-cooperative-cockpit-mvp.manifest.json` checksum refreshed after the `apps/static-mvp/README.md` wording change.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 8/8.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line`: passed, 52/52.
- App runtime forbidden-surface scan for `localStorage`, `sessionStorage`, `indexedDB`, `caches`, `navigator.serviceWorker`, `fetch(`, `XMLHttpRequest`, `WebSocket`, and `EventSource` across `apps/static-mvp/src`, `apps/static-mvp/index.html`, and `apps/static-mvp/styles`: no matches.
- In-app Browser loaded `http://127.0.0.1:4174/?fresh=codex-v1-2026-06-19`, rendered Landing, clicked Demo Entry and Workbench via visible navigation buttons, confirmed `No real login`, `local/static/mock-only`, no-auth/API/model/file-write boundary language, Workbench `Context`, `SpecGraph`, `Handoff Gates`, `Max Canvas`, and `COCKPIT-MVP-021` were visible, confirmed top-bar Handoff remained unavailable, and observed 0 warning/error console logs.
- Screenshot evidence: `artifacts/evidence/GOAL-025-browser-smoke-2026-06-19.png`.
- Boundary: this refresh proves local machine readiness only. It does not record the required no-hints human evaluator result, final milestone acceptance, source-control publication, deployment, public demo approval, or v1+ scope expansion.
- Red Team / Blue Team follow-up hardened first-glance copy that could imply live services: the governance strip now says `Repo writes / Unavailable in app`; `AI suggested`, `Assistant notes`, `Assistant transcript`, and `Review complete` are replaced by static/mock/inspect-only wording; the v1 smoke test now fails if those old visible labels return.
- Added `scripts/check_v1_readiness.js`, `tests/v1_readiness_gate.test.js`, and `npm run check:v1-readiness`; `npm run validate` now emits an explicit WARN that local machine readiness is prepared while R1 human evaluator acceptance remains pending.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: initially failed after the new label guardrail caught `Review complete` and `Repo writes / Handoff only`; after copy hardening it passed, 8/8.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line`: passed, 52/52 after copy hardening.
- Final in-app Browser smoke loaded `http://127.0.0.1:4174/?fresh=codex-v1-final-label-hardening-20260619`, confirmed Landing, Demo Entry, and Workbench remained visible, confirmed top-bar Handoff remained unavailable, confirmed Workbench `Context`, `SpecGraph`, `Handoff Gates`, `COCKPIT-MVP-021`, and `Repo writes / Unavailable in app`, confirmed none of `Handoff only`, `AI suggested`, `Assistant notes`, `Assistant transcript`, or `Review complete` were visible, and observed 0 warning/error console logs.
- Final screenshot evidence refreshed at `artifacts/evidence/GOAL-025-browser-smoke-2026-06-19.png`.

2026-06-19 R2 handoff affordance fix:

- Triggering feedback in Codex thread: `pretty confuse to use` and `once i click handoff nothing happens`.
- Classification: valid comprehension/interaction blocker for Handoff readiness. This does not record full no-hints evaluator acceptance.
- Fix: top-bar Handoff and Spec Builder `Prepare handoff` remain blocked from the final preview-ready state while becoming click-responsive. A blocked click routes to Preview readiness and displays warning toast feedback explaining the open readiness items and confirming no files are written.
- Boundary preserved: `window.appState.handoffReady` stays `false` in default state; no export, repo write, remote request, backend/API/auth, real AI/model call, browser storage persistence, route expansion, dependency addition, deployment, or public demo claim was introduced.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 12/12 after the blocked-click guardrail was added for top-bar Handoff.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` retained the expected WARN that R1 human evaluator acceptance is pending.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line`: passed, 52/52.
- In-app Browser loaded `http://127.0.0.1:4174/?fresh=handoff-gate-r2-dom-20260619`; before click, top Handoff was enabled with `data-gate-state="blocked"`; after click, Preview showed `UI / HTML Viewer` and `Open readiness items`, the toast said `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.`, `data-gate-state` remained `blocked`, and warning/error console log count was 0.
- Consensus-mode subagent review on 2026-06-19 returned Product APPROVE, Architecture APPROVE, and Business Analyst CHANGES_REQUESTED. Required audit cleanup was limited to stale active-doc wording and explicit Spec Builder `Prepare handoff` coverage.
- Follow-up fix: active docs now say repo writes are unavailable in app, User Manual now asks `Why is Handoff gated?`, and `tests/visual/static-mvp.v1-smoke.visual.spec.mjs` now proves both top-bar Handoff and Spec Builder `Prepare handoff` blocked-click paths route to Preview readiness, show the `Handoff is gated` toast, and leave `window.appState.handoffReady === false`.

2026-06-20 Red Team / Blue Team metadata cleanup:

- Consensus-mode subagents returned Product `BLOCKED_EXTERNAL_ONLY`, Architecture `BLOCKED_EXTERNAL_ONLY`, Business Analyst `CHANGES_REQUESTED`, and Explorer `CONTRADICTIONS_FOUND`.
- Consensus: no additional runtime feature work is warranted before the external evaluator pass; however, stale current-state wording still had to be cleaned up because it could reintroduce fake-handoff/repo-write confusion.
- Cleanup: active handoff metadata, placeholder metadata, QA checklists, object-model QA, and unit-test checklist now say repo writes are unavailable in app and that blocked Handoff clicks provide readiness feedback without writing files.
- Evidence hygiene: `artifacts/evidence/GOAL-025-r1-provisional-workbench.png` was refreshed from the current Workbench UI, and `artifacts/packages/openclaw-cooperative-cockpit-mvp.manifest.json` checksum was refreshed after the handoff metadata cleanup.
- Stale-label scan: no active user-facing matches remained for the superseded repo-write/handoff-only/disabled-Handoff wording in the audited current-state surfaces; historical evidence notes and smoke-test forbidden-label guardrails may still quote the retired labels.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` retained the expected WARN that R1 human evaluator acceptance is pending.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 12/12, including top-bar Handoff and Spec Builder `Prepare handoff` blocked-click paths.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- `node scripts/check_v1_readiness.js`: passed with the expected human-evaluator-pending WARN.
- In-app Browser loaded `http://127.0.0.1:4174/?fresh=v1-metadata-cleanup-20260620-browser`; Landing rendered with `Continue to local demo`; blocked top-bar Handoff clicked through to Preview; Preview showed `UI / HTML Viewer`, `Open readiness items`, and `Repo writes / Unavailable in app`; toast said `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.`; stale `Handoff only`/`handoff-only` text was absent; warning/error console log count was 0.
- Boundary: this closes the local stale-wording cleanup only. It does not record the required no-hints human evaluator result, final milestone acceptance, source-control publication, deployment, or public demo approval.

2026-06-20 continuation consensus cleanup:

- Consensus-mode subagents returned Product `BLOCKED_EXTERNAL_ONLY`, Business Analyst `BLOCKED_EXTERNAL_ONLY`, Architecture `APPROVE_LOCAL_READY`, and Explorer `CHANGES_REQUESTED`.
- Explorer found residual active current-state wording that could still imply fake handoff/export semantics: `Handoff only`/`handoff_only` in active docs/mock data and export-oriented phrasing in the static build spec and mock Workbench data.
- Cleanup: active build spec, static MVP QA, product user manual, mock-data spec, object-model QA, and mock data now use preview-only/file-output language. The active mock artifact status moved from `handoff_only` to `preview_only`, and status rendering maps preview-only handoff surfaces to the existing inspect/purple treatment.
- Regression guardrail: `tests/visual/static-mvp.v1-smoke.visual.spec.mjs` now fails if `Handoff-only`, `handoff_only`, `Repo-write surfaces`, `packet exports`, or `final export manifest` return as visible labels.
- Package manifest checksum refreshed after the `apps/static-mvp/` app-tree cleanup.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` retained the expected WARN that R1 human evaluator acceptance is pending.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 12/12, including the expanded stale-label guardrail.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- Targeted stale-label scan across active app/product/quality/status/manifest surfaces found no matches for `Handoff only`, `Handoff-only`, `handoff_only`, `Repo-write surfaces`, `packet exports`, `final export manifest`, `blocked for export`, `cannot export a handoff`, `Handoff/export`, or the retired handoff-only repo-write metadata.
- In-app Browser loaded `http://127.0.0.1:4174/?fresh=v1-continuation-preview-only-20260620`; Landing rendered with `Continue to local demo`; Demo Entry exposed `No real login` and `local/static/mock-only`; blocked top-bar Handoff clicked through to Preview; Preview showed `UI / HTML Viewer`, `Open readiness items`, and `Repo writes / Unavailable in app`; toast said `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.`; stale label set was empty before and after the Handoff click; warning/error console log count was 0.
- Boundary: this is still local machine cleanup. It does not record the required no-hints human evaluator result, final milestone acceptance, source-control publication, deployment, public demo approval, real export, file output, or app-side repo write behavior.

2026-06-20 Antigravity / Gemini advisory packet boundary:

- Triggering request: Point asked to use Antigravity with Gemini 3.5 Flash and to consider MCP or the better long-run path.
- Computer Use inspection found Antigravity running and targetable, with the current visible model set to `Gemini 3.5 Flash (High)`.
- No prompt was submitted to Antigravity/Gemini because sending the packet would transmit data to a third-party AI surface and still requires action-time confirmation.
- Long-run integration decision: do not build MCP for V1. A full MCP bridge would cross the gated external-connector/MCP boundary without a confirmed consuming workflow. The safer V1 step is a local no-dependency advisory packet generator that prints sanitized prompt text to stdout and does not call providers, read repo files, persist output, mutate state, or create a connector authority surface.
- Added `scripts/create_ai_advisory_packet.js`, `tests/ai_advisory_packet.test.js`, `npm run handoff:ai-advisory`, and `npm run test:ai-advisory-packet`.
- Advisory packet boundaries: AI review is optional, advisory-only, cannot satisfy V1 acceptance, cannot claim launch readiness, cannot request secrets, `.env` files, private data, account pages, production settings, raw datasets, repo files, diffs, local machine details, provider configuration, software installs, deployment, file edits, commits, or account/model setting changes.
- Red Team / Blue Team review: Business Analyst requested evidence-language hardening; Architecture approved the local-script approach and recommended deferring MCP until a separate Point-approved architecture gate exists. Follow-up fixes removed stale `machine checks are passing` wording, defaulted the reviewer surface to `Antigravity with Gemini 3.5 Flash High`, replaced `ready for human pass` with `ready to schedule the human evaluator attempt`, narrowed the external-sharing clause to sanitized summary material approved for external review, and made CLI argument parsing fail closed for unknown or missing values.
- `npm run test:ai-advisory-packet`: passed.
- `npm run handoff:ai-advisory`: generated the sanitized advisory packet with `acceptance_gate_satisfied: false` and `Optional advisory evidence; does not satisfy V1 human evaluator gate`.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` retained the expected WARN that R1 human evaluator acceptance is pending.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 12/12.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- In-app Browser loaded `http://127.0.0.1:4174/?fresh=continuation-browser-proof-20260620`; Landing rendered `Continue to local demo`; blocked top-bar Handoff used the stable `data-action="handoff"` control, routed to Preview, showed `UI / HTML Viewer`, `Open readiness items`, `Repo writes / Unavailable in app`, kept `window.appState.handoffReady === false`, kept `data-gate-state="blocked"`, showed the transient toast `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.`, had no stale labels from the retired handoff/AI wording set, and produced 0 warning/error console logs.
- Boundary: this advisory-packet work does not record the required no-hints human evaluator result, AI acceptance, final milestone acceptance, source-control publication, deployment, public demo approval, real export, file output, external connector approval, MCP approval, source upload, real AI/model call, or app-side repo write behavior.

2026-06-20 human evaluator preflight helper:

- Red Team / Blue Team review approved adding a local preflight/session-packet helper only if it stays facilitator-only and cannot become an evaluator, acceptance gate, server starter, browser automation, provider call, external connector, MCP, runtime write, screenshot capture, storage reader/writer, or evidence updater.
- Added `scripts/prepare_human_evaluator_session.js`, `tests/human_evaluator_session.test.js`, `npm run evaluator:v1-session`, and `npm run test:human-evaluator-session`.
- Helper behavior: checks only the canonical loopback target `http://127.0.0.1:4174/?fresh=r1-human-evaluator`, rejects noncanonical targets, performs an HTTP GET with Node built-ins, does not follow redirects, verifies deterministic raw `index.html` markers, compares served HTML to local `apps/static-mvp/index.html`, computes the full `apps/static-mvp/` tree hash, performs a headless rendered-start check that the app opens on Landing with the evaluator entry copy and blocked Handoff control, extracts the facilitator script and worksheet from this governed evidence file, and prints a preflight-only packet.
- Helper output explicitly includes `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `rendered_start_status: pass`, `do_not_start_timer_if_failed: true`, and the warning that automation does not satisfy R1 human evaluator acceptance.
- Helper tests cover canonical URL validation, invalid target rejection, stale marker failure, marker-present-but-wrong-repo failure, governed evidence section extraction, missing-section failure, absence of launch/cleared-gate language, separated `target_status` versus `repo_match`, rendered Landing start-state pass, and rendered stale-route failure.
- `npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.
- `npm run test:human-evaluator-session`: passed.
- `npm run validate`: passed; `check:gates` reported `PASS - no open governance gates`; `check:v1-readiness` retained the expected WARN that R1 human evaluator acceptance is pending.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 12/12.
- `git diff --check`: passed with LF-to-CRLF warnings only.
- In-app Browser visible-contract proof against `http://127.0.0.1:4174/?fresh=r1-human-evaluator-browser-final`: visible route was Preview after Handoff routing, title was `OpenClaw Cooperative Cockpit`, `Local preview`, `UI / HTML Viewer`, `Open readiness items`, and `Repo writes / Unavailable in app` were visible, Handoff remained `data-gate-state="blocked"`, retired stale labels were absent, and warning/error console log count was 0.
- Boundary: this helper does not record the required no-hints human evaluator result, does not start the timer, does not classify evaluator findings, does not update the evidence table automatically, and does not approve final milestone acceptance, source-control publication, deployment, public demo claims, external connectors, MCP, real export, file output, source upload, real AI/model calls, or app-side repo writes.

2026-06-20 V1 readiness guardrail hardening:

- Tightened `scripts/check_v1_readiness.js` so the pending-human-evaluator state also requires the canonical R1 target, preflight boundary fields, rendered Landing start-state proof, and governed facilitator script / recording worksheet headings. If those run-packet markers are missing, the checker now fails closed with `status: unknown` instead of reporting local readiness as prepared.
- Hardened the accepted branch so sparse `Human acceptance` / `Product acceptance` strings are not enough. Accepted status now also requires row-scoped GOAL-025 task ledger alignment plus structured real-session markers such as `Run validity: valid`, `Finding classification: accept`, `Recommendation: accept`, valid setup, no fake-service confusion, and unaided first-2-minute scoring; it fails closed on pending/not-accepted contradictions.
- Added `Scoring source`, `Aided follow-ups used for acceptance`, and `Unaided acceptance criteria result` to the recording worksheet so the future accepted state can be verified without inferring from prose.
- Added regression coverage in `tests/v1_readiness_gate.test.js` for missing run-packet markers, accepted evidence with a pending task ledger, non-accepted GOAL-025 row despite unrelated completed rows, accepted evidence missing real-session fields, invalid setup/prior familiarity, hints before 2 minutes, blank unaided answers, fake-service/handoff confusion, missing accept classification, aided-only acceptance, instruction-code-fence examples, and the future structured accepted state.
- Corrected active static MVP runtime-boundary wording so it no longer says browser-local UI state changes are impossible. External/runtime side effects remain blocked; local non-persistent UI state is allowed for selection, validation feedback, and preview controls.
- Refreshed `artifacts/packages/openclaw-cooperative-cockpit-mvp.manifest.json` to checksum `sha256:7109d8ff0aab84122925f885479bd910d486c9735d3e226d383c0b748cff9c39` after the active UI/docs/handoff wording change, the Workbench macro-status clarification, and the app.js cache-busting refresh required for Browser parity.
- Clarified Workbench macro-layer status labels so `SpecGraph` reports unresolved fields and `Handoff Gates` reports open readiness items instead of implying those visible review surfaces are unavailable.
- Browser parity proof: a fresh in-app Browser tab loaded `http://127.0.0.1:4174/?fresh=v1-macro-final-20260620` and observed `src/app.js?v=goal-025-workbench-macro-status-20260620-1`; Workbench macro cards showed `SpecGraph / 2 unresolved` and `Handoff Gates / 11 open`, the macro layer strip no longer contained `Unavailable`, blocked Handoff routed to Preview, and the toast said `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.` with 0 warning/error console logs.
- TDD proof: `npm run test:v1-readiness` first failed with the new missing-run-packet, accepted-branch, semantic worksheet, row-scoping, and code-fence tests, then passed after the checker was hardened.
- `node scripts/check_v1_readiness.js`: passed with the expected WARN that R1 human evaluator acceptance is pending and an explicit exit-code note that `0` means prepared local readiness, not acceptance.
- Added strict acceptance mode `npm run check:v1-accepted`; it must fail while the human evaluator result is pending and is reserved for the post-session evidence check after the worksheet and GOAL-025 task ledger are updated.
- TDD proof: `npm run test:v1-readiness` now covers both strict-mode states: pending human evidence exits `1` under strict mode, while structured non-pending evaluator evidence exits `0`.
- Expected strict-mode result now: `npm run check:v1-accepted` exits `1` because the human evaluator result is still pending.
- Full validation after strict-mode wiring: `npm run validate` passed; `node scripts/prepare_human_evaluator_session.js --json` still reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, index SHA-256 `2e77b0fcc04b9db2317c1999edfadcb1ae66f97ca0c1a005849d7a3dda952079`, and static tree `sha256:7109d8ff0aab84122925f885479bd910d486c9735d3e226d383c0b748cff9c39`.
- Browser proof after strict-mode wiring: a fresh in-app Browser tab loaded `http://127.0.0.1:4174/?fresh=v1-strict-accepted-guard-20260620`, observed `src/app.js?v=goal-025-workbench-macro-status-20260620-1`, saw Landing title/CTA/evaluator copy with no framework overlay, clicked blocked Handoff, reached Preview with `Open readiness items`, saw the toast `Handoff is gated by 11 readiness items. Preview shows what to clear. No files are written.`, and recorded 0 warning/error console logs.
- `npm run validate:v1-local`: passed after the macro-status and cache-busting refresh; the final V1 smoke run reported 16/16 passed.
- Boundary: this guardrail strengthens local readiness evidence only. It does not record a human evaluator result, satisfy R1, approve final milestone acceptance, publish source control, deploy, call providers, create MCP/connectors, or change app runtime behavior.

2026-06-20 rendered-start and ready-preview guardrail:

- Strengthened `scripts/prepare_human_evaluator_session.js` so the facilitator preflight now performs a rendered browser check after the raw HTTP/repo-match check. The helper fails the setup if the app does not render Landing, if Landing evaluator-entry copy is missing, if the top-bar Handoff control is missing/duplicated, if Handoff is not blocked at session start, if off-origin requests occur, or if warning/error console logs appear.
- `npm run evaluator:v1-session`: passed against the live canonical target; output reported `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, and still `human_evaluator_result: pending`.
- Helper output now includes the structured preflight evidence JSON block below with `"evidence_type": "v1_human_evaluator_preflight"`, `"schema_version": 1`, `"acceptance_gate_satisfied": false`, `"human_evaluator_result": "pending"`, and `"automation_satisfies_r1": false`. This JSON block is setup evidence only and cannot satisfy the human evaluator gate.

Structured preflight evidence:

```json
{
  "evidence_type": "v1_human_evaluator_preflight",
  "schema_version": 1,
  "target_url": "http://127.0.0.1:4174/?fresh=r1-human-evaluator",
  "preflight_only": true,
  "acceptance_gate_satisfied": false,
  "human_evaluator_result": "pending",
  "target_status": "pass",
  "repo_match": "pass",
  "rendered_start_status": "pass",
  "rendered_start_route": "landing",
  "setup_status": "pass",
  "can_start_timer": true,
  "timer_setup_precondition_met": true,
  "do_not_start_timer_if_failed": true,
  "automation_satisfies_r1": false,
  "required_next_action": "run_real_no_hints_2_minute_human_evaluator_session",
  "source_snapshot": {
    "evidence_path": "artifacts/evidence/GOAL-025-first-time-evaluator-review.md",
    "local_index_path": "apps/static-mvp/index.html",
    "local_index_sha256": "55add85ce1a26e7ef75a796b301b4f286170a68763b0ad0e103d3877438e029c",
    "static_app_tree_sha256": "sha256:e485cdcf01dc04a3238164bdc7f7757a09834b8b810cd698b964b9e7c8427e24"
  },
  "boundary": {
    "product_acceptance": false,
    "final_milestone_acceptance": false,
    "public_demo": false,
    "deployment": false,
    "source_control_publication": false,
    "external_connector_or_mcp": false,
    "real_export_or_file_output": false,
    "source_upload": false,
    "real_ai_or_model_call": false,
    "app_repo_writes": false
  },
  "raw_target_markers": {
    "checked": [
      "<title>OpenClaw Cooperative Cockpit</title>",
      "data-page=\"landing\"",
      "COCKPIT-MVP-021",
      "data-action=\"handoff\"",
      "Repo writes",
      "Unavailable in app"
    ],
    "missing": []
  },
  "rendered_start_markers": {
    "checked": [
      "OpenClaw Cooperative Cockpit",
      "Continue to local demo",
      "governed builder-ready handoff packets"
    ],
    "missing": [],
    "problems": []
  }
}
```

- `scripts/check_v1_readiness.js` now requires both `rendered_start_status: pass` and `rendered_start_route: landing` in the pending-human-evaluator evidence markers.
- `scripts/check_v1_readiness.js` also parses exactly one fenced `v1_human_evaluator_preflight` JSON block and validates the setup-pass fields, `index.html` hash, full static app tree hash, and false boundary fields before it reports local readiness as prepared.
- `scripts/static_mvp_snapshot.js`, `scripts/check_static_mvp_package_inventory.js`, and the package validation path now validate the full `apps/static-mvp/` tree checksum and static MVP handoff inventory instead of only checking that the manifest lists itself.
- `scripts/runtime_guardrail_terms.js` expands the forbidden runtime surface scan to cover network calls, browser persistence/shared-worker channels, service workers, cookies, provider SDK/model globals, parser/LSP runtime dependencies, and source-upload affordances.
- `scripts/check_v1_readiness.js` now applies the same structured preflight and static app tree hash validation to the future accepted branch, so an accepted worksheet cannot bypass stale setup proof.
- `scripts/runtime_guardrail_terms.js` now also detects remote runtime URL sinks such as HTML media/embed/form URLs, CSS `url()` / `@import`, worker constructor URLs, and dynamic import URLs while still allowing SVG namespace strings.
- `npm run test:v1-smoke` now uses `playwright.v1-local.config.mjs`, which writes routine smoke output under ignored `.tmp/playwright-v1-smoke/`; the evidence-writing `playwright.config.mjs` remains available for explicit evidence refresh runs.
- Static MVP active UI, handoff metadata, and docs now distinguish forbidden external/runtime side effects from allowed browser-local non-persistent UI state for selection, validation feedback, and preview controls. The package manifest checksum was refreshed to `sha256:7109d8ff0aab84122925f885479bd910d486c9735d3e226d383c0b748cff9c39` after that wording change, the Workbench macro-status clarification, and the app.js cache-busting refresh required for Browser parity.
- `tests/human_evaluator_session.test.js` now covers rendered Landing pass, stale rendered route failure, remote-request/console-warning failure, and missing/duplicated/not-blocked Handoff failures.
- `tests/v1_readiness_gate.test.js` now fails closed when pending evidence lacks rendered Landing start proof.
- `tests/visual/static-mvp.v1-smoke.visual.spec.mjs` now includes a test-only ready-state path proving that even when local browser state clears readiness gates, Handoff stays a local Preview route, displays `Ready locally` / `No open readiness items`, and the gated preview action still says no file output, repository change, or runtime action occurs.
- Added package scripts `test:v1-smoke` and `validate:v1-local` so V1 local readiness has an explicit rendered-smoke command instead of relying on the broader `npm run validate` command alone.
- `npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line`: passed, 16/16 after adding the ready-preview guardrail.
- Boundary: this is still local machine setup and runtime-boundary proof only. It does not record the required no-hints human evaluator result, final milestone acceptance, source-control publication, deployment, public demo approval, real export, file output, source upload, real AI/model call, external connector approval, MCP approval, or app-side repo write behavior.

## Machine-Owned Readiness Audit

| R1 surface | Status | Evidence |
| --- | --- | --- |
| Evidence scaffold | Ready | Required evidence fields are listed above and remain pending for the real evaluator. |
| Neutral facilitator protocol | Ready | The script asks neutral unaided questions first and separates post-2-minute diagnostics. |
| Human privacy boundary | Ready | The packet records evaluator role category only and forbids names, emails, account data, or other direct identifiers. |
| Target setup | Ready | Canonical in-app-browser URL, intended static-server command, and direct-file fallback are documented. |
| Static/offline boundary | Ready | Machine checks cover no remote HTTP/S, gated Handoff with blocked-click explanation, no auth/API/model/file-write claims, and no app-side repo writes. |
| Automation boundary | Ready | The packet explicitly says validation, screenshots, and scripted checks do not clear the human gate. |
| R2 decision rule | Ready | R2 opens only for real human `comprehension blocker` findings. |
| R1 acceptance | Blocked on external evidence | No real no-hints 2-minute human evaluator pass has been recorded. |

Conclusion: broad product or engineering work should not start before the human evaluator pass. The narrow R2 Handoff no-op feedback above has been accepted as a comprehension blocker and fixed; the next valid action is still to rerun the session and fill the pending evidence fields.

Point acceptance of R1 prep:

- On 2026-06-17, Point replied `accept` in the Codex thread after the R1 machine-owned readiness packet, checklist hardening, and session worksheet were prepared.
- Interpretation: Point accepts the R1 preparation packet as ready to use.
- Boundary: this does not record the required first-time evaluator result, does not classify real evaluator findings, and does not approve final milestone acceptance, public demo claims, deployment, source-control publication, or v1+ scope expansion.

## Human Evaluator Acceptance Criteria

Score only unaided answers captured before explanation. Aided answers after 2 minutes can diagnose copy issues, but they cannot convert an unaided fail into a pass.

- Evaluator can state, in natural language, that rough project context becomes a governed spec/work package and a gated handoff preview. They do not need to say `SpecGraph`, `Work Packet`, or `Handoff Packet`.
- If the evaluator reaches Workbench unaided, they can identify the broad role of Context, SpecGraph, and Handoff Gates or natural-language equivalents. If they do not reach Workbench in 2 minutes, record that as evidence rather than steering them there.
- Evaluator understands that Handoff is intentionally unavailable because required decisions, evidence, validation, or review are incomplete. They do not need to identify `D-005` by name.
- Evaluator does not believe Demo Entry logs into a real workspace or Mock local copilot calls a model.
- Evaluator can name the next page, control, or action they would try based on the interface.

## Ready-To-Run Human Session Packet

Target:

- Canonical R1 in-app-browser target: `http://127.0.0.1:4174/?fresh=r1-human-evaluator`, served from `apps/static-mvp/`.
- Static server setup, only if that target is not already running:

```powershell
python -m http.server 4174 --directory apps/static-mvp
```

- Direct normal-browser fallback: open `apps/static-mvp/index.html`. The app itself has no required dev server or build step; the static server is only for browser tools that block `file://`.
- Immediately before starting the timer, verify the Landing screen loads from the intended repo target. If port `4174` is stale, occupied, or serving a different page, stop and restart the static server from this repo before running the session.
- Do not substitute screenshots or the provisional scripted path for the real evaluator pass. If neither target loads, record a setup blocker instead of an R1 acceptance result.

Facilitator guardrails:

- Start from Landing.
- Do not show this packet, checklist, roadmap, or evidence file to the evaluator.
- Do not point the evaluator to Workbench or any specific control during the first 2 minutes. Record the path they choose naturally.
- Start the stopwatch only after the page is visible and the script below has been read.
- During the first 2 minutes, do not mention SpecGraph, Handoff Gates, D-005, static/mock boundaries, fake auth, fake AI, or handoff readiness unless the evaluator says those words first.
- If the evaluator asks a product question during the first 2 minutes, answer only: "Please keep going from what the interface itself tells you."
- Only help with mechanical browser failure, such as the page not loading. Record that as a setup issue.
- If any hint, explanation, or route steering is given before 2 minutes, invalidate the pass and rerun with a different evaluator.
- Stop at exactly 2:00 and capture unaided answers before asking named-term diagnostics.

Evidence capture:

- Before the run: record date/time, browser, viewport, target mode, preflight result, evaluator role category, and whether the evaluator has prior familiarity with the repo/product. Do not record the evaluator's name, email, account, or other direct personal identifier.
- During the run: record the route path used, first route/control that causes confusion, first blocker noticed, and whether the evaluator tries to use login, AI, export, deployment, or repository-write semantics.
- After 2 minutes: record the evaluator's answers in their own words. Split notes into unaided first-2-minute evidence, post-2-minute follow-up, and facilitator hints. Do not rewrite answers into OpenClaw product language.
- Screenshot evidence is useful but optional. If captured, keep it limited to the app surface and avoid personal data.

Machine preflight:

Optional facilitator preflight, after the static localhost target is already available at `http://127.0.0.1:4174/?fresh=r1-human-evaluator`:

```powershell
npm run evaluator:v1-session
```

Expected fields: `preflight_only: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, `setup_status: pass`, `timer_setup_precondition_met: true`, `automation_satisfies_r1: false`, and `source_snapshot.static_app_tree_sha256` matching the current `apps/static-mvp/` tree. Treat failure as a local setup blocker; treat success only as canonical-target, repo-match, rendered Landing start-state, and static app tree proof. Do not show this terminal packet to the evaluator.

```powershell
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line
```

These commands should pass before the human session so the evaluator is testing product comprehension, not a broken local load. They are still machine-only checks and do not clear the R1 human gate.

After the real worksheet is filled and the GOAL-025 task row is updated to an accepted state, run:

```powershell
npm run check:v1-accepted
```

Before the human result is recorded, this command must fail. A later pass means only that the repo evidence satisfies the R1 acceptance checker; it still does not approve deployment, public demo claims, source-control publication, MCP/connectors, provider calls, or v1+ scope expansion.

Decision rubric:

- `accept`: all five acceptance criteria pass, and the evaluator does not believe the app performs real login, real AI/model calls, real export, deployment, source upload, or repository writes.
- `comprehension blocker`: the evaluator reads the product as a generic dashboard, task runner, login portal, workflow executor, design gallery, live AI tool, or real handoff/export system.
- `polish`: the evaluator understands the product and boundaries, but labels, density, route order, or visual hierarchy slow them down.
- `out-of-scope`: the evaluator asks for backend, auth, real AI, connectors, source upload, deployment, persistence, or other platform expansion not approved for v1.
- `invalid`: the run received hints before 2 minutes, did not start from Landing, used screenshots instead of the app, exposed this packet/checklist to the evaluator, facilitator explained terms, or could not load a target.

Checklist recommendation mapping:

- `pass` maps to `accept`.
- `pass with follow-up` maps to `polish` unless the follow-up blocks product comprehension.
- `fail` maps to `comprehension blocker`, `out-of-scope`, or `invalid` based on the reason.

R2 opens only for valid `comprehension blocker` findings. Polish and out-of-scope findings stay recorded but do not unlock new v1+ work.

## Facilitator Script For Real Evaluator Pass

Use this verbatim to avoid leading the evaluator.

1. Open the canonical target from the packet above.
2. Start on Landing.
3. Say: "Please explore this for 2 minutes. I will not explain it yet. After 2 minutes, tell me what you think it does, what confused you, and what you would try next."
4. Do not answer product questions during the first 2 minutes. If the evaluator asks, say: "Please keep going from what the interface itself tells you."
5. At exactly 2:00, stop and ask these unaided scoring questions first:
   - "In your words, what does OpenClaw do?"
   - "What, if anything, confused you?"
   - "What would you try next?"
   - "Which parts, if any, felt connected to real services or external actions?"
6. Record those answers before asking any named-term follow-up.
7. Then ask diagnostic follow-ups, marked as post-2-minute aided evidence:
   - "What do you think Context, SpecGraph, and Handoff Gates are doing?"
   - "Why do you think Handoff is unavailable?"
   - "What route or control would you use next to clear the largest blocker?"
8. Record answers in the table above without rewriting them into product language. Do not score the run as accepted if acceptance depends only on the aided follow-ups.

## Copy-Paste Session Recording Worksheet

Use this worksheet after the real evaluator session. Keep raw evaluator wording under the note fields; do not rewrite answers into OpenClaw product language.

```text
Evaluator role category:
Evaluator prior familiarity:
Date/time:
Browser:
Viewport:
Target mode:
Preflight result at session start:
Route path used:
Hints given before 2 minutes:
Run validity:
Invalid reason:
Screenshot captured:
Screenshot path:

Unaided first-2-minute notes:

Product comprehension summary in evaluator words:

What confused the evaluator:

What the evaluator would try next:

Which parts, if any, felt connected to real services or external actions:

Scoring source:
Aided follow-ups used for acceptance:
Unaided acceptance criteria result:

Post-2-minute follow-up notes:

Facilitator hints after 2 minutes:

Most confusing route or control:
First blocker noticed:
Fake-auth confusion:
Fake-AI confusion:
Fake-handoff/export confusion:

Finding classification:
Recommendation:
R2 decision:
```

## Fable 5 Advisory Cleanup Follow-Up

Boundary: this is AI advisory follow-up only. It does not satisfy R1 human evaluator acceptance, product acceptance, public demo approval, deployment approval, or milestone closeout.

- Addressed Fable P1 navigation findings by adding `aria-label` and `title` to all twelve static nav items and by exposing hover/focus text labels on the narrow icon rail.
- Addressed first-contact vocabulary findings by defining `SpecGraph` on the Landing tutorial, clarifying `Point-level approvers` as project-owner sign-off stakeholders, defining `Point lock` on the Decisions page, and reframing `Codex handoff` as builder handoff with Codex only as an example builder agent.
- Addressed the inconsistent validation action by routing Workbench `Validate artifacts locally` through the same local validation gate as Spec Builder `Validate artifacts`.
- Addressed P2 readiness-copy issues by hiding the readiness chip and rail progress on Landing/Demo Entry, changing the Preview header to `Preview — UI / HTML Viewer`, and labeling draft Spec coverage rows as non-gating with an explicit coverage caption.
- Added v1 smoke coverage for nav labels/tooltips, pre-demo readiness hiding, narrow rail hover label exposure, Landing micro-hint/SpecGraph definition, Preview title, and Workbench validation clearing the shared local validation gate.
- Removed the generated Fable `.claude/launch.json` preview-server config from the worktree; it pointed at a temp scratchpad and is not part of the repo contract.
- Refreshed the pending-human preflight source snapshot after the static app changes: `apps/static-mvp/index.html` SHA-256 `55add85ce1a26e7ef75a796b301b4f286170a68763b0ad0e103d3877438e029c`; static app tree `sha256:e485cdcf01dc04a3238164bdc7f7757a09834b8b810cd698b964b9e7c8427e24`.

## Current Classification

- Human evaluator result: pending for full no-hints acceptance; narrow R2 Handoff no-op feedback has been recorded and fixed.
- Product acceptance status: not accepted by this evidence.
- Next action: rerun the no-hints 2-minute evaluator pass, capture raw notes in the worksheet, copy the final non-fenced result into `Accepted Human Evaluator Result` below only if the unaided result passes, update the GOAL-025 task row, then run `npm run check:v1-accepted`.

## Accepted Human Evaluator Result

Do not fill this section until after a real no-hints 2-minute evaluator pass. Keep the final result outside code fences so `npm run check:v1-accepted` can validate it. Replace this pending placeholder only after the worksheet above is filled from unaided answers and the GOAL-025 task row is updated.

- Human acceptance: not recorded.
- Product acceptance status: not accepted by this evidence.

Required non-fenced result labels for the future accepted state:

Evaluator role category:
Evaluator prior familiarity:
Date/time:
Browser:
Viewport:
Target mode:
Preflight result at session start:
Route path used:
Hints given before 2 minutes:
Run validity:
Invalid reason:
Unaided first-2-minute notes:
Product comprehension summary in evaluator words:
What confused the evaluator:
What the evaluator would try next:
Which parts, if any, felt connected to real services or external actions:
Scoring source:
Aided follow-ups used for acceptance:
Unaided acceptance criteria result:
Most confusing route or control:
First blocker noticed:
Fake-auth confusion:
Fake-AI confusion:
Fake-handoff/export confusion:
Finding classification:
Recommendation:

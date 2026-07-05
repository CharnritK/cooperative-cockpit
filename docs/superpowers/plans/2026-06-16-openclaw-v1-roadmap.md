# OpenClaw V1 Roadmap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move OpenClaw Cooperative Cockpit from the current GOAL-024 closeout branch to accepted static MVP v1, then sequence v1+ work without violating Point gates, static/offline scope, or source-control approval boundaries.
**Architecture:** Keep v1 as a static/offline artifact-first cockpit. The app remains `apps/static-mvp/index.html` plus vanilla JavaScript modules and CSS: `mockData.js` owns fixtures, `state.js` owns browser-local mutable state, `router.js` owns route switching, and `app.js` owns rendering/interactions until a tested extraction is approved. Handoff remains a gated local preview, not a live export or repo write.
**Tech Stack:** HTML, CSS, vanilla JavaScript, local Node validation scripts, Playwright visual/behavior tests, Storybook docs/test scaffold. No new runtime dependencies, backend, API, auth, database, deployment, external connectors, real AI/model calls, browser storage persistence, source upload, or app-side repo writes without explicit Point lock.

---

## Current State

- Current branch: `agent/GOAL-024-static-mvp-v1-closeout`.
- GOAL-024 is implemented locally and Point-accepted on 2026-06-16.
- The current worktree contains uncommitted GOAL-024 changes and evidence. Do not stage, commit, push, open a PR, merge, tag, or deploy unless Point explicitly authorizes that source-control action.
- Current static route canon is the GOAL-021 twelve-route local journey. Do not add a thirteenth route without Point lock.
- Current required next step from `docs/ops/STATUS.md`: run a first-time evaluator UX review.
- `npm run validate` is the deterministic repo validation gate. `check:gates` must pass without open gates after the 2026-06-16 final token approval.

## Non-Negotiable Gates

- [ ] Product scope changes require Point lock.
- [ ] Architecture changes require Point lock when they introduce a new framework, service boundary, persistence model, runtime mutation, or external execution path.
- [ ] New dependencies or frameworks require Point lock.
- [ ] Backend, API, database, auth, deployment, real AI/model calls, MCP/connectors, source upload, browser storage persistence, and repo writes from app code require Point lock.
- [x] Final token approval requires Point lock. Point approved this gate on 2026-06-16.
- [ ] Screenshot baseline promotion requires Point lock.
- [ ] Public demo claims, source-control publication, release tags, and final milestone acceptance require Point lock.

## Roadmap Summary

1. **R0: GOAL-024 acceptance readiness** - Freeze, review, and accept the implemented v1 closeout. Completed on 2026-06-16.
2. **R1: First-time evaluator review** - Prove v1 comprehension before any feature work.
3. **R2: Comprehension blocker fixes** - Fix only evaluator-blocking issues within existing routes and scope.
4. **R3: Token and visual governance** - Reconcile final token/baseline questions only after evaluator evidence exists.
5. **R4: Maintainability extraction** - Split safe pure helpers only if tests protect behavior.
6. **R5: SpecGraph/readiness contract hardening** - Strengthen static trace, readiness, evidence, and handoff semantics.
7. **R6: V1+ product unlock decision** - Choose exactly one next product lane.
8. **R7: Approved platform expansion spikes** - Only after Point approval, evaluate dependencies, backend, real AI, connectors, or deployment as separate tracks.

## R0: GOAL-024 Acceptance Readiness

**Objective:** Get the current v1 closeout ready for a Point accept/revise decision without adding product scope. Point accepted GOAL-024 on 2026-06-16.

**Allowed paths:**

- `artifacts/evidence/GOAL-024-static-mvp-v1-closeout.md`
- `artifacts/evidence/GOAL-024-static-mvp-v1-smoke.png`
- `docs/ops/STATUS.md`
- `docs/ROADMAP.md`
- `docs/TASKS.md`
- Existing GOAL-024 touched static MVP files only if a defect is found during review.

**Tasks:**

- [x] Review `git status --short --branch` and confirm no unrelated dirty files are mixed into GOAL-024.
- [x] Review GOAL-024 evidence for: twelve routes, `COCKPIT-MVP-021`, no remote HTTP/S, handoff disabled, no new dependencies, no backend/API/auth/deploy/real AI, and final token approval record.
- [x] Re-run deterministic validation.
- [x] Re-run targeted Playwright regression for the non-snapshot static MVP tests.
- [x] Prepare a Point decision note with exactly two options: accept GOAL-024 as v1 closeout, or return a narrow revision list.

**Verification commands:**

```powershell
git status --short --branch
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
```

**Exit criteria:**

- [x] Validation passes, with no open `check:gates` warning after final token approval.
- [x] Playwright targeted regression passes.
- [x] Point accepts GOAL-024 or provides a narrow revision list.

**Fallbacks:**

- [ ] If validation fails from GOAL-024 files, fix only the failing closeout defect and repeat R0.
- [ ] If validation fails from unrelated dirty files, stop and report the unrelated blocker.
- [x] If Point does not accept, do not start R1 fixes until the revision list is clear. Superseded by Point acceptance on 2026-06-16.

## R1: First-Time Evaluator Review

**Objective:** Prove that an evaluator unfamiliar with the repo understands v1 within 2 minutes.

**Allowed paths:**

- `quality/STATIC_MVP_FIRST_TIME_EVALUATOR_UX_REVIEW_CHECKLIST.md`
- `quality/CLAUDE_DESIGN_QA_AND_VALIDATION_PLAN.md`
- `apps/static-mvp/QA_CHECKLIST.md`
- `artifacts/evidence/GOAL-025-first-time-evaluator-review.md`
- Non-snapshot smoke test: `tests/visual/static-mvp.v1-smoke.visual.spec.mjs`

**Tasks:**

- [x] Create `artifacts/evidence/GOAL-025-first-time-evaluator-review.md` from the existing first-time evaluator checklist.
- [x] Harden the evaluator packet with Red Team / Blue Team review so unaided comprehension is scored before any named-term follow-up.
- [x] Record the machine-owned readiness audit and keep R1 acceptance blocked on real human evidence.
- [x] Add a copy-paste session recording worksheet for the real human evaluator pass.
- [ ] Run one no-hints 2-minute evaluator pass before explaining terms.
- [ ] Record evaluator role, viewport, browser, route path used, hints given, comprehension summary, first confusion point, first blocker noticed, fake-auth/fake-AI/fake-handoff confusion, and screenshot evidence if available.
- [x] Add a non-snapshot Playwright smoke test only if the existing tests do not cover all twelve routes, no remote HTTP/S requests, disabled handoff, and static/mock boundary labels.
- [ ] Classify findings as: accept, comprehension blocker, polish, or out-of-scope.

**Verification commands:**

```powershell
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
```

The v1 smoke test is required once `tests/visual/static-mvp.v1-smoke.visual.spec.mjs` exists because it carries the durable twelve-route, no-network, disabled-handoff, and static/mock-boundary coverage.

**Exit criteria:**

- [ ] Evaluator can state: rough context becomes governed SpecGraph/spec, decisions/evidence, Work Packet, and gated handoff preview.
- [ ] Evaluator identifies Workbench macro layers: Context, SpecGraph, Handoff Gates.
- [ ] Evaluator understands why D-005, evidence, validation, and review blockers keep Handoff unavailable.
- [ ] Evaluator does not believe Demo Entry logs into a real workspace or Mock local copilot calls a model.
- [ ] Evaluator can name the next page/control to clear the largest readiness blocker.

**Fallbacks:**

- [ ] If evaluator thinks this is a generic dashboard, task runner, login portal, workflow executor, or design gallery, stop feature work and open R2.
- [ ] If evaluator expects Handoff to produce files, commits, deployments, or external actions, fix boundary copy before any v1+ work.
- [x] If no human evaluator is available, run a scripted self-review and mark it as provisional; do not treat it as acceptance.

## R2: Comprehension Blocker Fixes

**Objective:** Fix only the issues that prevent v1 acceptance. No new feature scope.

**Allowed paths:**

- `apps/static-mvp/src/app.js`
- `apps/static-mvp/src/mockData.js`
- `apps/static-mvp/src/state.js`
- `apps/static-mvp/src/router.js`
- `apps/static-mvp/styles/*.css`
- `apps/static-mvp/QA_CHECKLIST.md`
- `docs/product/USER_MANUAL.md`
- `artifacts/evidence/GOAL-026-v1-comprehension-fixes.md`
- Targeted tests under `tests/visual/`

**Tasks:**

- [ ] Convert each evaluator failure into one narrow acceptance criterion.
- [ ] Fix copy, labels, hierarchy, disabled-state language, or route affordances within existing routes only.
- [ ] Preserve local/static/mock-only boundaries and browser-local state semantics.
- [ ] Avoid adding new panels unless the panel already exists in the current route surface.
- [ ] Record each fix with before/after evidence.

**Verification commands:**

```powershell
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
rg -n "localStorage|sessionStorage|indexedDB|caches|navigator\\.serviceWorker|fetch\\(|XMLHttpRequest|WebSocket|EventSource" apps/static-mvp/src apps/static-mvp/index.html apps/static-mvp/styles
rg -n "api key|sign in|login with|deploy now|export file|commit changes|push to|live model|real AI" apps/static-mvp
```

**Exit criteria:**

- [ ] Every R1 comprehension blocker is fixed or explicitly deferred with Point approval.
- [ ] The app still has twelve local routes and no remote/runtime semantics.
- [ ] Handoff remains visibly gated and local-only.
- [ ] No new dependency, framework, backend, storage, connector, source upload, or app-side repo write is introduced.

**Fallbacks:**

- [ ] If a blocker requires a new route, pause and ask Point for route expansion approval.
- [ ] If a blocker requires real AI, backend, connector, upload, persistence, or source parsing, downgrade to static mock/provenance/spec language and record the gap.
- [ ] If visual fixes create snapshot drift, do not update baselines in R2 unless Point separately approves baseline promotion.

## R3: Token And Visual Governance

**Objective:** Resolve remaining contrast, active CSS variable, runtime cleanup, and screenshot baseline questions without confusing design polish with product acceptance. Final token approval is already recorded as Point-approved on 2026-06-16.

**Allowed paths:**

- `docs/design-system/13_STATUS_LANGUAGE_CANON.md`
- `docs/design-system/tokens/openclaw.tokens.json`
- `apps/static-mvp/styles/*.css`
- `quality/CLAUDE_DESIGN_QA_AND_VALIDATION_PLAN.md`
- `tests/visual/static-mvp.visual.spec.mjs`
- `tests/visual/static-mvp.visual.spec.mjs-snapshots/` only after Point baseline approval
- `artifacts/evidence/GOAL-027-token-visual-governance.md`

**Tasks:**

- [ ] Inventory token JSON, CSS variables, active status colors, contrast, and route-level visual claims.
- [ ] Separate three decision types: recorded final token approval, active CSS/runtime cleanup, screenshot baseline promotion.
- [ ] Ask Point for explicit approval before changing token canon, promoting baselines, or treating candidate screenshots as approved beyond the current recorded scope.
- [ ] If approved, update only the approved visual/token scope.

**Verification commands:**

```powershell
npm run validate
git diff --check
npm run test:visual:list
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
```

Only after Point approves baseline regeneration:

```powershell
npm run test:visual
```

**Exit criteria:**

- [x] Token status is recorded as approved for the current static MVP scope on 2026-06-16.
- [ ] Baseline status is recorded as approved, deferred, or revised.
- [ ] Visual semantics still match `docs/design-system/13_STATUS_LANGUAGE_CANON.md`.
- [ ] No token or color state relies on color alone without readable text.

**Fallbacks:**

- [ ] If evaluator issues conflict with token polish, prioritize comprehension and safety over aesthetic consistency.
- [ ] If visual snapshots fail unexpectedly, keep the failure evidence and do not promote baselines.
- [x] If final token approval is not given, keep the current deferred status explicit in `docs/ops/STATUS.md`. Superseded by Point approval on 2026-06-16.

## R4: Maintainability Extraction

**Objective:** Reduce `app.js` risk through small pure-helper extraction only after v1 acceptance and tests are stable.

**Allowed paths:**

- `apps/static-mvp/src/app.js`
- `apps/static-mvp/src/mockData.js`
- `apps/static-mvp/src/state.js`
- `apps/static-mvp/src/router.js`
- Optional new helpers under `apps/static-mvp/src/`
- Targeted tests under `tests/visual/`
- `artifacts/evidence/GOAL-028-static-mvp-maintainability-extraction.md`

**Tasks:**

- [ ] Identify pure readiness, SpecGraph, handoff preview, route metadata, and formatting logic inside `app.js`.
- [ ] Extract one helper group at a time; do not convert to React, Vite, TypeScript, backend, or a new build step.
- [ ] Keep all module imports relative and browser-compatible from `index.html`.
- [ ] Add or update targeted tests for behavior affected by the extraction.

**Verification commands:**

```powershell
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
```

**Exit criteria:**

- [ ] No user-visible behavior changes unless explicitly scoped.
- [ ] Static file loading still works from `apps/static-mvp/index.html`.
- [ ] No new dependency or build command is required.
- [ ] Route switching, Workbench object selection, readiness queue, local copilot, and handoff gating still pass tests.

**Fallbacks:**

- [ ] If extraction creates unstable diffs, revert only the extraction slice and keep behavior fixes.
- [ ] If a module boundary requires a bundler, stop and create a Point dependency decision note instead.
- [ ] If tests are insufficient to protect behavior, add tests first and defer extraction.

## R5: SpecGraph And Readiness Contract Hardening

**Objective:** Make the static product contract clearer: selected context leads to SpecGraph/spec, decisions/evidence, Work Packet, and Handoff Packet preview.

**Allowed paths:**

- `docs/product/STATIC_MVP_OBJECT_MODEL.md`
- `docs/product/STATIC_MVP_MOCK_DATA_SPEC.md`
- `docs/product/STATIC_MVP_GOLDEN_SCENARIO.md`
- `docs/product/USER_MANUAL.md`
- `apps/static-mvp/src/mockData.js`
- `apps/static-mvp/src/app.js`
- `apps/static-mvp/QA_CHECKLIST.md`
- `tests/visual/`
- `artifacts/evidence/GOAL-029-specgraph-readiness-contract.md`

**Tasks:**

- [ ] Audit whether every route reinforces the same journey: context -> SpecGraph/spec -> Point decisions -> evidence/review -> Work Packet -> gated Handoff Packet preview.
- [ ] Strengthen static trace/evidence clarity without adding live source parsing or upload.
- [ ] Make readiness blockers easier to diagnose without implying live execution.
- [ ] Confirm Workbench is not perceived as a generic workflow runner or Dify clone.

**Verification commands:**

```powershell
npm run validate
git diff --check
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
rg -n "runner|execute|execution log|connector catalog|source upload|deploy|runtime log|agent admin|Dify clone" apps/static-mvp docs/product quality
```

**Exit criteria:**

- [ ] All route copy and mock data point to the same object model.
- [ ] Evidence and trace surfaces show why handoff is blocked.
- [ ] Static AI annotations remain clearly inspect-only/mock-only.
- [ ] No fake execution logs, connector catalogs, auth/settings, runtime logs, generic artifact library, or new route appears.

**Fallbacks:**

- [ ] If the product still reads as a workflow executor, cut execution-like labels before adding features.
- [ ] If evidence clarity requires real source parsing, create a future approved spike and keep v1 static.
- [ ] If mock data becomes too complex, reduce scenario breadth instead of adding infrastructure.

## R6: V1+ Product Unlock Decision

**Objective:** Choose one narrow v1+ lane after v1 acceptance. Do not run multiple product expansions in parallel.

**Candidate lanes:**

- [ ] **Lane A: SpecGraph readiness depth** - stronger blockers, requirements, decisions, and handoff preview within existing routes.
- [ ] **Lane B: Evidence/trace clarity** - clearer static trace graph and evidence summaries without parsing/upload.
- [ ] **Lane C: Design-system completion** - CSS variable reconciliation, runtime token cleanup, and approved visual baselines after the recorded final token approval.
- [ ] **Lane D: Handoff package hardening** - better static handoff placeholder/schema/provenance without app-side repo writes.
- [ ] **Lane E: Platform spike** - backend, AI, connectors, auth, source upload, or deployment research only after Point approves the platform question.

**Decision rule:**

- [ ] Pick Lane A if evaluator confusion is mostly about readiness and why handoff is blocked.
- [ ] Pick Lane B if evaluator confusion is mostly about evidence credibility and traceability.
- [ ] Pick Lane C if the product is understood but visual/system consistency blocks review confidence.
- [ ] Pick Lane D if v1 is accepted but handoff artifacts need cleaner downstream packaging.
- [ ] Pick Lane E only when Point explicitly decides v1+ should leave static/offline scope.

**Verification commands for the decision package:**

```powershell
npm run validate
git diff --check
```

**Exit criteria:**

- [ ] One lane is selected.
- [ ] Allowed paths are declared before implementation.
- [ ] Required Point locks are recorded before any gated work starts.
- [ ] Success criteria and fallback criteria are written before code changes.

**Fallbacks:**

- [ ] If two lanes look equally important, choose the one closest to evaluator acceptance and defer the other.
- [ ] If the lane needs a dependency, backend, connector, source upload, deployment, or real AI, pause implementation and run R7 first.
- [ ] If Point does not choose, continue only with docs/evidence cleanup that preserves current scope.

## R7: Approved Platform Expansion Spikes

**Objective:** Evaluate non-static capabilities only after explicit Point approval. These are not v1 work.

**Possible spikes after approval:**

- [ ] Dependency/framework decision.
- [ ] Backend/API persistence boundary.
- [ ] Real AI/model-call architecture.
- [ ] Source upload or repo ingestion safety model.
- [ ] Connector/MCP integration.
- [ ] Auth/private workspace model.
- [ ] Deployment/public demo path.

**Required decision memo for any spike:**

- [ ] Problem statement.
- [ ] User value.
- [ ] Proposed dependency or service.
- [ ] Local static fallback.
- [ ] Threat model and privacy boundary.
- [ ] Rollback plan.
- [ ] Files likely touched.
- [ ] Validation commands.
- [ ] Approval needed before implementation.

**Default fallback:** Keep the capability static/mock/provenance-only and update product docs rather than building a live integration.

## Dependency Strategy

- [ ] Default dependency policy through v1: freeze runtime dependencies.
- [ ] Existing dev tooling allowed by current repo state: Playwright, Storybook, local Node validation scripts.
- [ ] Do not run package installation commands for roadmap work unless Point approves the dependency decision.
- [ ] Do not add CDN assets, hosted fonts, analytics, SDKs, API clients, auth helpers, storage libraries, upload parsers, LSP/parser packages, or AI SDKs without Point lock.

**Dependency approval packet must include:**

- [ ] Exact package name and version range.
- [ ] Runtime or dev-only classification.
- [ ] Why existing code cannot solve the problem.
- [ ] Security/privacy review.
- [ ] Lockfile impact.
- [ ] Rollback plan.
- [ ] Validation updates.

## Test Matrix

**Every phase:**

```powershell
npm run validate
git diff --check
```

**Static MVP runtime/UI changes:**

```powershell
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.goal021.visual.spec.mjs tests/visual/static-mvp.point-ux.visual.spec.mjs --reporter=line
rg -n "localStorage|sessionStorage|indexedDB|caches|navigator\\.serviceWorker|fetch\\(|XMLHttpRequest|WebSocket|EventSource" apps/static-mvp/src apps/static-mvp/index.html apps/static-mvp/styles
```

**Route/no-network/handoff claims:**

```powershell
npx playwright test -c playwright.config.mjs tests/visual/static-mvp.v1-smoke.visual.spec.mjs --reporter=line
```

This command is required for R0/R1 once `tests/visual/static-mvp.v1-smoke.visual.spec.mjs` exists.

**Visual baseline work:**

```powershell
npm run test:visual:list
```

Only after Point approves baseline regeneration:

```powershell
npm run test:visual
```

**Manual evaluator evidence:**

- [ ] `quality/STATIC_MVP_FIRST_TIME_EVALUATOR_UX_REVIEW_CHECKLIST.md`
- [ ] Evidence file under `artifacts/evidence/`
- [ ] Screenshot/browser proof when available.
- [ ] Explicit statement of unresolved gates.

## Fallback Handling

- [ ] If a task needs new routes, stop and ask Point for route expansion approval.
- [ ] If a task needs dependencies, stop and write a dependency approval packet.
- [ ] If a task needs backend/API/auth/database/deployment/real AI/connectors/source upload/browser persistence, downgrade to static mock/provenance/spec language unless Point approves a platform spike.
- [ ] If Playwright visual snapshots fail, record the failure and do not update snapshots without Point approval.
- [ ] If the in-app browser cannot load `file://`, use Playwright local file tests and record the browser blocker honestly.
- [ ] If subagents disagree, Codex resolves against repo canon: `docs/ops/STATUS.md`, `docs/product/*`, `apps/static-mvp/QA_CHECKLIST.md`, and current validation output.
- [ ] If wrapper/provider capacity is unknown, use local Codex fallback and do not inspect billing, quota, payment, subscription, or usage pages.
- [ ] If unrelated dirty work blocks validation, isolate it in the report and do not revert user changes.

## Subagent Usage Plan

**Controller responsibilities:**

- [ ] Codex owns final synthesis, repo edits, validation, evidence, privacy boundaries, and approval gates.
- [ ] Codex must inspect live files and commands before accepting subagent conclusions.
- [ ] Codex must not let subagents authorize Point-gated actions.

**Read-only advisory subagents:**

- [ ] Product manager: phase order, scope cuts, acceptance criteria, what not to build.
- [ ] Architecture expert: dependency policy, module boundaries, test strategy, failure modes.
- [ ] Business analyst/QA: evaluator evidence, stakeholder risks, reporting surfaces, acceptance gates.
- [ ] Explorer: specific codebase questions only, such as "where is handoff readiness computed?"

**Implementation subagents:**

- [ ] Use `superpowers:subagent-driven-development` for execution.
- [ ] Spawn workers only after task ID, branch, allowed paths, expected files, validation commands, and approval gates are declared.
- [ ] Give each worker a disjoint write set.
- [ ] Never run parallel workers on `apps/static-mvp/src/app.js` or the same CSS file.
- [ ] Prefer one implementation worker per narrow slice, then one spec reviewer and one code-quality reviewer.
- [ ] Use wrapper commands only with explicit allowed paths, for example:

```powershell
npm run codex:coder -- --allowed-paths "apps/static-mvp/src/app.js,apps/static-mvp/QA_CHECKLIST.md,artifacts/evidence/GOAL-026-v1-comprehension-fixes.md" "<bounded prompt>"
```

**Review sequence per implementation task:**

- [ ] Worker implements the bounded slice.
- [ ] Spec reviewer checks requirements, scope, and Point gates.
- [ ] Code-quality reviewer checks maintainability, tests, and regressions.
- [ ] Codex integrates, validates, and records evidence.

## Reporting Surfaces

- [ ] `docs/ops/STATUS.md` - current state canon.
- [ ] `docs/ROADMAP.md` - phase sequencing ledger.
- [ ] `docs/TASKS.md` - task history and status ledger.
- [ ] `apps/static-mvp/QA_CHECKLIST.md` - manual acceptance checklist.
- [ ] `quality/STATIC_MVP_FIRST_TIME_EVALUATOR_UX_REVIEW_CHECKLIST.md` - evaluator protocol.
- [ ] `artifacts/evidence/*.md` - phase evidence and command results.
- [ ] `artifacts/packages/*.manifest.json` - package identity and checksum surface.

## Immediate Recommendation

- [ ] Do not start new features.
- [x] Finish R0: Point accepted GOAL-024 and final token approval on 2026-06-16.
- [ ] Execute R1: first-time evaluator review.
- [ ] Then fix only R1 comprehension blockers.
- [ ] Then choose one v1+ lane.

Anything broader before R1 evidence is premature. It will reduce decision quality and increase the chance of building infrastructure around an unproven product reading.

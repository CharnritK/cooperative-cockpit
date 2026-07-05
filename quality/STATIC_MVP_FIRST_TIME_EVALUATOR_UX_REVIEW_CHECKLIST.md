# Static MVP First-Time Evaluator UX Review Checklist

Status: Current QA aid
Scope: Static MVP UX readiness only

Use this checklist with a person who has not recently worked on the repo. Time-box the first pass to 2 minutes before explaining terms or intent. Do not show this checklist, roadmap, or evidence packet to the evaluator.

## Setup

- [ ] For in-app Browser or localhost review, use `http://127.0.0.1:4174/?fresh=r1-human-evaluator` served from `apps/static-mvp/`.
- [ ] Direct-file fallback: open `apps/static-mvp/index.html` only when localhost/browser tooling is not being used.
- [ ] Start from Landing.
- [ ] Prefer a desktop or laptop viewport for the scored first pass. If a smaller viewport is used, record it exactly rather than resizing mid-session.
- [ ] Do not explain the product before the evaluator speaks.
- [ ] Record viewport, browser, date, evaluator role category, prior familiarity, route path, target mode, and whether any hints were given.
- [ ] If using the in-app browser where `file://` is blocked, make sure the static target is already available before opening the canonical URL.
- [ ] Optional facilitator preflight: when the static target is already available on port 4174, run `npm run evaluator:v1-session`; proceed only if the packet reports `target_status: pass`, `repo_match: pass`, `rendered_start_status: pass`, `rendered_start_route: landing`, `setup_status: pass`, `timer_setup_precondition_met: true`, `acceptance_gate_satisfied: false`, `human_evaluator_result: pending`, `automation_satisfies_r1: false`, and `source_snapshot.static_app_tree_sha256` for the current `apps/static-mvp/` tree.
- [ ] Treat preflight success as setup proof only. It does not score the evaluator, satisfy R1, approve V1, or replace the worksheet. Do not show the terminal packet to the evaluator.
- [ ] Verify the Landing screen loads from the intended repo target immediately before starting the timer.
- [ ] Start the stopwatch only after the page is visibly loaded and the neutral prompt has been read.
- [ ] Invalidate the pass if the facilitator gives product hints, explains terms, points to Workbench, or steers the route before 2 minutes.

## Two-Minute Product Comprehension

- [ ] Evaluator can state, in natural language, that OpenClaw helps turn rough project context into a governed spec/work package and gated handoff preview. Exact terms are not required.
- [ ] Evaluator can describe the local journey they discovered without being pointed to the intended path.
- [ ] Evaluator understands this is a static/local preview, not a connected service.

Fail if the evaluator thinks the app is mainly a generic dashboard, task runner, login portal, or visual design gallery.

## Workbench Macro-Layer Clarity

- [ ] If the evaluator reaches Workbench unaided, they can identify Context, SpecGraph, and Handoff Gates as the primary Workbench macro layers or describe their roles in equivalent natural language.
- [ ] Evaluator understands Object Outline, Spatial Board, Inspector, Trace, focus lenses, Mixed Map, and Flat Flow are drill-down depth, not separate product promises.
- [ ] Evaluator can select an object and describe why the right panel changed.

Fail if Workbench reads as a decorative graph or if the macro layers are hidden by canvas/detail density. If the evaluator does not reach Workbench in 2 minutes, record that as evidence instead of steering them there.

## SpecGraph And Handoff-Gate Understanding

- [ ] Evaluator can explain that selected context feeds a governed spec draft or equivalent planning artifact.
- [ ] Evaluator can explain that required decisions, evidence, validation, and review blockers keep Handoff unavailable. Exact decision IDs are not required.
- [ ] Evaluator can find at least one route or control that explains a blocker.

Fail if the evaluator thinks Handoff should produce a real file, commit, deployment, or external action from the local UI.

## No Fake-Auth Or Fake-AI Confusion

- [ ] Demo Entry makes clear there is no real login, auth, backend, connector, or private workspace.
- [ ] Mock local copilot makes clear there are no AI calls, backend calls, or files written.
- [ ] Project Initialize transcript reads as static mock guidance, not a live assistant session.

Fail if the evaluator asks where credentials go, expects a real workspace connection, or believes the copilot generated live output.

## Handoff Readiness Clarity

- [ ] Evaluator can identify whether Handoff is ready or blocked.
- [ ] Clicking a blocked Handoff control explains the readiness gate instead of doing nothing.
- [ ] Evaluator can name the next page or control they would use to clear the largest blocker.
- [ ] Evaluator can distinguish local readiness from real Point approval.

Fail if the evaluator cannot tell why Handoff is gated/blocked, reports that Handoff appears to do nothing, or mistakes local browser state for real approval.

## Evidence To Record

- [ ] Product comprehension summary in evaluator words.
- [ ] Most confusing route or control.
- [ ] First blocker the evaluator noticed.
- [ ] Any fake-auth, fake-AI, or fake-handoff confusion.
- [ ] Notes split into unaided first-2-minute evidence, post-2-minute follow-up, and any facilitator hints.
- [ ] Whether screenshot evidence was captured.
- [ ] Screenshot path, if captured.
- [ ] Run validity and invalid reason, if any.
- [ ] Recommendation mapped to the roadmap taxonomy:
  - `pass` -> `accept`.
  - `pass with follow-up` -> `polish`, unless the follow-up blocks product comprehension.
  - `fail` -> `comprehension blocker`, `out-of-scope`, or `invalid` based on the reason.

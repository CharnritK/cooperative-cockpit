# QA Checklist

Use this checklist to verify that changes meet the repository’s quality standards.

## General

- [ ] Validation scripts (`npm run validate`) pass.
- [ ] The `.gitignore` does not ignore critical files.
- [ ] No new dependencies were added.
- [ ] Only declared paths were modified.
- [ ] Documentation is updated where relevant.

## Static MVP assimilation

- [ ] All twelve current local routes exist and open without errors.
- [ ] No user‑facing label says “Run”.  
- [ ] The handoff manifest is complete.  
- [ ] No network or API calls are made.  
- [ ] The MVP remains read‑only and static.
- [ ] The Workbench primary path clearly shows selected context, governed spec, D-005 gate and handoff preview.
- [ ] The primary demo path clearly shows rough context -> governed spec -> decision/evidence gate -> handoff preview without adding a route beyond the GOAL-021 twelve-route surface.
- [ ] D-005 is visible as the static Codex handoff governance checkpoint.
- [ ] Missing acceptance criteria, missing/unreviewed evidence, or unresolved D-005 visibly blocks handoff readiness.
- [ ] The handoff packet preview includes objective, allowed paths, forbidden actions, required work, acceptance criteria, validation commands, stop conditions, and final response format.
- [ ] Architecture graph and handoff preview mock-data schemas remain valid JSON under `schemas/`.

## Static MVP object model lock

- [ ] `docs/product/STATIC_MVP_OBJECT_MODEL.md` classifies visible objects as core, supporting, internal mock-only, merged/renamed, deferred, or forbidden.
- [ ] `docs/product/STATIC_MVP_SCREEN_MAP.md` maps all twelve current local routes to the locked journey/object model without adding routes.
- [ ] `docs/product/STATIC_MVP_MOCK_DATA_SPEC.md` covers workspace, project, context nodes, selected context, spec draft, review run, findings, decisions, evidence, work packet, handoff packet, agent roles, and validation results.
- [ ] `docs/product/SCOPE_GUARDRAILS_AND_POINT_LOCKS.md` preserves no backend, API, auth, database, deployment, runtime workflow execution, real agent orchestration, external connectors, MCP implementation, or new dependencies.
- [ ] Product-lock decisions in `docs/product/POINT_LOCK_DECISIONS.md` remain accepted for GOAL-005 through GOAL-009, or any change has explicit Point lock.

## GOAL-008 static MVP QA closeout

- [ ] Object visibility is verified across the current twelve local routes: Project, Context Nodes, Selected Context, Spec Draft, Review Run, Findings, Decisions, Evidence, Artifact Reference, Work Packet, Handoff Packet and Validation Results.
- [ ] Scope-creep checks confirm no routes beyond GOAL-021, dependencies, backend/API/auth/database/deployment, runtime workflow execution, real orchestration, external connectors, MCP, secrets, file-output actions, filesystem API or app-driven repo write behavior.
- [ ] Handoff-readiness checks confirm Handoff and gated-preview controls remain blocked from the final preview-ready state while static gates are blocked, blocked clicks explain the readiness gate, and any ready handoff behavior stays local-only and writes no files.
- [ ] No-network evidence confirms the static MVP makes no remote HTTP/HTTPS requests after loading from local files.
- [ ] Unsafe-label evidence confirms buttons and CTAs do not use action labels that imply live execution, export, deployment, authentication or external connection.
- [ ] GOAL-008 evidence records product-doc review, command output, manual/browser QA observations, unresolved issues and next recommended action.

## QA Hardening

- [ ] QA tests cover all acceptance criteria.  
- [ ] All known issues are documented in `docs/ops/STATUS.md`.
- [ ] Artifacts added during QA have manifests.  
- [ ] The QA checklist is updated after each cycle.

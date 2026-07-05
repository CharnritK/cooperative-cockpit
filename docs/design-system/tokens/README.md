# OpenClaw Token Files

`openclaw.tokens.json` is the Point-approved semantic token set for the current static MVP scope as of 2026-06-16. DS-003 audit notes map current static MVP raw values across color, type, spacing, radius, shadow, z-index, motion, and layout. Runtime CSS reconciliation and any future token/runtime cleanup remain separate approved implementation work.

## Token status values

- `candidate`: plausible package value, not audited.
- `adopted`: backed by current style audit as an assimilation candidate; still requires reviewer approval before runtime use.
- `deprecated`: old/raw value should be replaced.
- `needs-review`: requires contrast or product review.

## Current DS-003 warning

Technical evidence is recorded in `artifacts/evidence/design-system/token-audit/DS-003-token-contrast-and-coverage.md`. It supported PASS_WITH_WARNINGS before Point approval; Point recorded final token approval on 2026-06-16 while leaving the implementation gaps below as follow-on cleanup, not as an open final-token gate.

Notable gaps:
- `text.dim` on a white panel is AA large-only.
- Runtime motion values differ from `openclaw.tokens.json`.
- Runtime left-rail width is `228px`, while `layout.sidebarWidth` is `248px`.
- Some runtime CSS variables are not defined in the current token/base variable set.

## Rule

Do not hardcode token raw values into components. Map raw styles through the token audit first.

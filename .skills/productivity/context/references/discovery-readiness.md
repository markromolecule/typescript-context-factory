# Discovery Specification and Readiness

Use this while writing or auditing `docs/context/<feature>-<date>/CONTEXT.md` (scaffolded from [`.templates/CONTEXT.md`](../../../../.templates/CONTEXT.md)). Keep the brief focused on product and system boundaries; leave implementation unit design to `plan`.

## Record in `CONTEXT.md`

- Frontmatter state: `status` (`draft | grilling | ready`) and `grill_status` (`pending | completed | user-opted-out`).
- Goal, user value, measurable success, affected actors, and decision authority.
- Primary journey plus applicable edge, failure, abuse, concurrency, and lifecycle scenarios with expected outcome and recovery.
- Explicit scope and non-goals (with brief exclusion rationale when it protects downstream planning).
- Evidence inventory: `path:line` or URL, verification state (`verified`, `assumption`, `unknown`, or `conflict`), and 1-line consequence. Mark proposed files as new rather than inspected.
- Linked ADRs (`docs/adr/ADR-NNNN-*.md`) as 1-line rows—never duplicate full 1-3-1 analysis.
- Open unknowns/blockers: question, owner, whether it blocks `ready`, and resolution.

## Token-Efficiency Checks

- `CONTEXT-MAP.md` stays ≤ 60 lines (pointer index only).
- `CONTEXT.md` stays ≤ 120 lines (no pasted source files, repo manuals, or raw grill Q&A transcripts).
- Optional `docs/` artifacts (e.g., `glossary.md`) exist only when domain ambiguity requires them.

## Ready Gate (Hard Stop Before `plan`)

Set `status: ready` **only** after pausing for explicit user confirmation and verifying all of the following:

- `grill_status` is `completed` (interactive `grill-with-docs` Q&A resolved all material `unknown` and `conflict` items) **or** `user-opted-out` (explicit user opt-out with zero blocking unknowns or architectural forks).
- Measurable success, scope, and non-goals are explicit and confirmed by the user (with date).
- Actors, permissions, and key failure/recovery scenarios are named.
- Every material architectural fork has a user-approved (`status: accepted`) `adr` linked in both `CONTEXT.md` and `CONTEXT-MAP.md`.

`status: ready` + `grill_status !== pending` authorizes handoff to `plan`. If requirements change after grilling, re-open `grill-with-docs` (`status: grilling`) and recheck affected claims and linked ADRs before planning.

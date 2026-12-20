---
feature: factory-hardening-and-ts-standards
date: 2026-12-20
status: shipped
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Factory Structure Hardening, Anti-Bloat Refactor, Friction Automation & Standard TS Rules

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link evidence by `path:line`; prune raw Q&A before `ready`.

## 1. Goal & Measurable Success

- **Problem:** The factory mixes internal meta-docs with consumer assets, duplicates index/guide/agent content, carries oversized (> 200-line) scripts/templates/rules, requires manual bookkeeping between user and skills, and has TypeScript rule globs/content coupled to one stack while missing core TS engineering standards.
- **User Value:** Lower token footprint, faster host onboarding, less manual skill/maintenance ceremony, accurate context routing, and standard TypeScript rule coverage across diverse TS repositories.
- **Success Criteria:**
  - Zero redundant/duplicate files or double-listed README index blocks; oversized scripts/rules/templates refactored under agreed line budgets.
  - Accurate `resolve-context.ts` routing (zero false positives on `user.ts`/backend `src/`, zero false negatives on `packages/db/src/`, controlled principle fan-out) and scalable `CONTEXT-MAP.md` lifecycle.
  - Automated host setup / skill-friction reduction commands verified by unit tests and `pnpm validate:strict`.
  - Updated standard TypeScript rules covering missing core domains and aligned with stack positioning.

## 2. Actors, Ownership & Boundaries

| Actor / System                | Permissions / Authority                            | Boundary Touched                                    |
| ----------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| Repository maintainer         | Approves structure, removals, ADRs, and rule scope | `rules/`, `agents/`, `skills/`, `scripts/`, `docs/` |
| Host TS repository & AI tools | Consumes submodule, synced skills, and CLI scripts | `.context-factory/`, `AGENTS.md`, AI client dirs    |
| Factory CI & validators       | Enforces schemas, links, line caps, and unit tests | `schemas/`, `scripts/validate.ts`, `.github/`       |

## 3. Scope & Non-Goals

- **In Scope:**
  - **Unified TypeScript rule set & standard TS updates:** Keep one cohesive TS rule set (no multi-framework stack packs); add 3 lean standard TS rules (`security-and-auth.md`, `observability-and-logging.md`, `testing-ui.md`); fix routing globs (`use[A-Z]*.ts`/`use-*.ts`, frontend-only `project-structure.md`, `**/packages/db/**/*.ts`), domain-scoped principle resolution, `pragmatic-design.md` typo/bloat, error-style consistency, and type-safety boundary ergonomics.
  - **Redundancy removal & single-source contracts:** Remove `docs/guide/HOME.md` (merge into `docs/guide/README.md`), eliminate duplicate hand-authored vs. generated README link lists, collapse `agents/*/prompts/` into lean `AGENT.md` specs, and sync stale guide references (e.g., missing ADRs in `architecture-and-relationships.md`).
  - **Deep SRP script refactoring & doc trimming:** Analyze oversized `scripts/` modules by function/responsibility and extract cohesive single-responsibility modules cleanly (no arbitrary `< 200` line lint cap); trim bloated Markdown docs (`templates/DESIGN.md`, `pragmatic-design.md`).
  - **Agent-driven automation & low friction:** Auto-sync rule↔principle cross-references & README indexes from rule frontmatter; add idempotent `scripts/bootstrap-host.ts`; update `AGENTS.md` + `skills/` so agents auto-run routing, gates, sync, and context archival while merging redundant back-to-back pre-plan confirmations when zero ADR forks exist.
  - **`CONTEXT-MAP.md` archival & release hygiene:** Support `status: shipped | archived` with `docs/context/ARCHIVE.md` (validated by `index-integrity.ts`, keeping `CONTEXT-MAP.md` ≤ 60 lines permanently, and archiving the 12 shipped factory contexts); include `docs/guide/` in `FACTORY_LAYOUT.releaseEntries`.
- **Non-Goals (Explicitly Excluded):**
  - Multi-framework stack packs or a host `.context-factory.json` pack matrix.
  - Arbitrary hard line-count lint caps on `scripts/` (use genuine SRP refactoring instead).
  - Heavy user-facing wrapper CLI frameworks; editing production code or creating `TASK.md` before ADR approval and `status: ready`.

## 4. Key Scenarios & Recovery

| Scenario                         | Trigger                                         | Expected Outcome                                                 | Failure / Recovery                                 |
| -------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| Host adopts factory submodule    | Runs automated host setup/sync command          | Wires host instructions, config/profile, and synced skills       | Non-destructive checks; refuses silent overwrites  |
| Agent resolves context for files | Runs `resolve-context.ts` on backend/DB/UI      | Returns exact matching rules/specialists without principle bloat | Unknown layers/config fail fast with valid options |
| Shipped context ages out         | Feature ships / `CONTEXT-MAP.md` approaches cap | Active map stays ≤ 60 lines; completed entries archived cleanly  | Validator verifies active + archive links intact   |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                          | State    | Fact & Consequence                                                                                                  |
| ------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------- |
| `rules/typescript/hooks/custom-hooks.md:5-11`                 | verified | Glob `**/use*.ts` false-matches backend `user.ts` files.                                                            |
| `rules/typescript/common/project-structure.md:5-6`            | verified | Frontend React/Next.js rule uses `**/src/**/*.ts`, matching pure backend files.                                     |
| `rules/typescript/database/prisma-orm.md:5-11`                | verified | Glob `**/src/**/db/**/*.ts` misses `packages/db/src/client.ts` recommended by `monorepo-turborepo.md`.              |
| `scripts/lib/routing/context-resolver.ts:185-244`             | verified | 6 `alwaysApply` rules fan out to all 8 `principles/` files on every TS file.                                        |
| `docs/context/CONTEXT-MAP.md:1-53`                            | verified | 53/60 lines used with 12 completed contexts still `ready`; conflicts with `index-integrity.ts:283-318`.             |
| `docs/guide/HOME.md:1-41` & `docs/guide/README.md:1-38`       | verified | `HOME.md` duplicates `README.md` and `docs/guide/README.md`; `architecture-and-relationships.md` stops at ADR-0008. |
| `scripts/sync-indexes.ts:15-26` & `README.md:124-140`         | verified | Generated coverage link blocks duplicate hand-authored README tables across hubs.                                   |
| `scripts/lib/config/layout.ts:30-41`                          | verified | `releaseEntries` ships `README.md` without `docs/guide/`, breaking packaged release guide links.                    |
| `scripts/lib/gates/workflow-gates.ts:1-475` (+8 scripts)      | verified | 9 `scripts/` files exceed 200 lines (`workflow-gates.ts` 475L, `index-integrity.ts` 382L, etc.).                    |
| `templates/DESIGN.md:1-229` & `pragmatic-design.md:78-84`     | verified | Both exceed 200 lines; `pragmatic-design.md` has `thisrules` typo at lines 79 & 83.                                 |
| `agents/pm-agent/AGENT.md` & `prompts/*.md`                   | verified | `system-prompt.md` + `subagent-invocation.md` (10 files) repeat substantial `AGENT.md` / `SKILL.md` prose.          |
| `skills/engineering/review/references/review-checklist.md:12` | verified | Security/AuthZ, observability/logging, resilience, and UI testing lack dedicated `rules/typescript/` files.         |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0012`](../../adr/ADR-0012-single-source-agents-and-graph-sync.md) — Single-source `AGENT.md`, deduplicated README indexes, and rule-driven graph sync.
  - [`ADR-0013`](../../adr/ADR-0013-context-map-archival-and-scoped-routing.md) — `CONTEXT-MAP.md` + `ARCHIVE.md` lifecycle, unified TS rules + 3 core additions, precision routing, and release guides.
- **Supporting Docs:** None.

## 7. Open Unknowns & Blockers

| Question                       | Owner | Blocks `ready`? | Resolution                                   |
| ------------------------------ | ----- | --------------- | -------------------------------------------- |
| _No blocking unknowns remain._ | —     | no              | Grill complete; ADR-0012 & ADR-0013 accepted |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-20`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`2026-12-20`)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`2026-12-20`)
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

---
feature: context-workflow-guardrails-and-factory-sync
date: 2026-12-18
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Context Workflow Guardrails & Factory Sync Hardening

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Agents can prematurely edit `main` during Q&A/alignment instead of enforcing `/context`, and exported skills leave unresolved `<factory>/` script placeholders with optional _"when available"_ hedging.
- **User Value:** Agents strictly separate read-only alignment/Q&A from `/context`-gated implementation across both this factory repo and submodule host repos, while synced skills embed runnable script paths with mandatory gate invocations.
- **Success Criteria:**
  - Single-source root `AGENTS.md` + thin `CLAUDE.md` (`@AGENTS.md`) pointer enforce a 3-tier intent-gating policy with zero duplicated prose.
  - `docs/guide/submodule-setup.md` provides a copy-ready host `AGENTS.md` / `CLAUDE.md` intent-gating block.
  - `scripts/lib/validators/index-integrity.ts` validates relative Markdown links in root `AGENTS.md` and `CLAUDE.md` during `pnpm validate:strict`.
  - `scripts/lib/utils/markdown-links.ts` resolves `<factory>/` placeholders across submodule, in-repo, and global syncs; workflow skills (`plan`, `execute`, `review`, `ship`) invoke factory scripts mandatorily.
  - `pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, and `pnpm format:check` all pass.

## 2. Actors, Ownership & Boundaries

| Actor / System | Permissions / Authority                                                          | Boundary Touched                            |
| -------------- | -------------------------------------------------------------------------------- | ------------------------------------------- |
| User / Author  | Asks questions, aligns goals, approves `CONTEXT.md` / ADRs / `TASK.md`           | Chat turns, `docs/context/`, `docs/tasks/`  |
| AI Agent       | Read-only on Q&A/alignment; routes changes via `/context` or explicit override   | `AGENTS.md`, `CLAUDE.md`, `.skills/`        |
| `sync-skills`  | Rewrites Markdown links, `compatibility:`, and `<factory>/` on skill export      | `scripts/lib/utils/markdown-links.ts`       |
| `validate.ts`  | Validates schemas, index completeness, and links in root agent instruction files | `scripts/lib/validators/index-integrity.ts` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Create canonical root `AGENTS.md` enforcing the **3-tier intent-gating policy**:
    1. _Q&A / Discussion / Goal Alignment_ → strictly read-only; answer, clarify tradeoffs, and offer `/context` when ready.
    2. _Features, behavior, architecture, or multi-file changes_ → mandatory `/context → /grill-with-docs → /adr → /plan → /execute → /test → /review → /ship` (never edit `main` directly; if user requests edits without invoking `/context`, pause and route into `/context`).
    3. _Trivial edits (typos/1-line fixes) or explicit user override_ → allowed directly **only** when explicitly requested or confirmed by the user (never inferred from ambiguous remarks).
  - Create thin root `CLAUDE.md` (`@AGENTS.md` import + pointer) — zero duplicated rules.
  - Update `docs/guide/submodule-setup.md` with a copy-ready host `AGENTS.md` / `CLAUDE.md` intent-gating snippet, and update root `README.md` for discoverability.
  - Extend `scripts/lib/validators/index-integrity.ts` (and unit tests) to validate relative Markdown links in root `AGENTS.md` and `CLAUDE.md` when present.
  - Rewrite `<factory>/` placeholders in `scripts/lib/utils/markdown-links.ts` (submodule `.context-factory/`, in-repo `scripts/`, global `<abs>/`) while preserving fenced code blocks + add unit/E2E tests.
  - Remove _"when available"_ hedging on `check-gates.ts` and `resolve-context.ts` in `.skills/productivity/{plan,execute,ship}/SKILL.md` and `.skills/engineering/review/SKILL.md`.
- **Non-Goals (Explicitly Excluded):**
  - Multi-client `.rules/` exporter (`.cursor/rules/*.mdc`, `.claude/rules/*.md`) — Codex/ADE `/` and `@` discovery already works.
  - Reusable `.templates/AGENTS.md` file — copy-ready host snippet in `docs/guide/submodule-setup.md` avoids extra template surface area.
  - Executable LLM eval harness or vendor-specific `hooks.json` runtime hooks — defer until proven needed.

## 4. Key Scenarios & Recovery

| Scenario               | Trigger                                                    | Expected Outcome                                                   | Failure / Recovery                                                  |
| ---------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Q&A / Alignment        | User asks questions or shares thoughts ("I think X...")    | Agent stays strictly read-only; offers `/context` when ready       | Revert premature edits and restart cleanly from `/context`          |
| Non-trivial Change Req | User asks to change code/skills without running `/context` | Agent pauses and starts `/context` (never edits `main` directly)   | `check-gates.ts` blocks unapproved/wrong-branch execution           |
| Trivial / Override     | User explicitly asks for a 1-line typo fix or direct edit  | Allowed directly only after explicit request/confirmation          | If scope expands mid-edit, stop and escalate to `/context`          |
| Skill Sync (Submodule) | `node .context-factory/scripts/sync-skills.ts`             | `<factory>/scripts/...` rewrites to `.context-factory/scripts/...` | Fenced code blocks stay untouched; unit tests catch regressions     |
| Skill Sync (In-Repo)   | `node scripts/sync-skills.ts`                              | `<factory>/scripts/...` rewrites to `scripts/...`                  | E2E test asserts zero `<factory>` placeholders in synced `SKILL.md` |
| Skill Sync (Global)    | `node scripts/sync-skills.ts --global`                     | `<factory>/scripts/...` rewrites to `<absFactoryRoot>/scripts/...` | Deterministic POSIX path normalization                              |
| Broken Root Link       | Relative link in `AGENTS.md`/`CLAUDE.md` breaks            | `pnpm validate:strict` fails with exact broken link finding        | Fix link before shipping                                            |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                     | State      | Fact & Consequence                                                                        |
| ----------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------- |
| `AGENTS.md`, `CLAUDE.md`                        | `new`      | Root instruction entrypoints (single source in `AGENTS.md`, thin pointer in `CLAUDE.md`). |
| `scripts/lib/utils/markdown-links.ts:170-257`   | `verified` | Rewrites Markdown links & `compatibility:`, not `<factory>/` command prefixes.            |
| `.skills/productivity/plan/SKILL.md:32,47`      | `verified` | Uses `<factory>/` with _"when available"_ hedging on `check-gates`/`resolve-context`.     |
| `.skills/productivity/execute/SKILL.md:19,29`   | `verified` | Uses `<factory>/` with _"When available"_ on `pre-execute` gate.                          |
| `.skills/engineering/review/SKILL.md:22`        | `verified` | Uses `<factory>/` with _"when available"_ on `resolve-context.ts --diff`.                 |
| `.skills/productivity/ship/SKILL.md:35`         | `verified` | Uses `<factory>/` with _"when available"_ on `pre-ship` gate.                             |
| `docs/guide/submodule-setup.md:95-106`          | `verified` | Existing host `AGENTS.md`/`CLAUDE.md` snippet lacks intent-gating guardrails.             |
| `scripts/lib/validators/index-integrity.ts:327` | `verified` | Validates README & guide links; natural hook to validate root agent instruction links.    |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** None required (no hard-to-reverse architectural fork).

## 7. Open Unknowns & Blockers

_None — all grilling branches resolved._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

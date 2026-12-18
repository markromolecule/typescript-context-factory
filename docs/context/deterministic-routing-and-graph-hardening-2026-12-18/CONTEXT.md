---
feature: deterministic-routing-and-graph-hardening
date: 2026-12-18
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Deterministic Context Routing, Graph Hardening & Token-Lean Guardrails

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Agents currently discover applicable rules and verify workflow guardrails via prompt-only checklists—burning tokens on context-hunting and retries—while 18/32 rules set `alwaysApply: true` despite narrow globs, 5/8 `.principles/*.md` bodies drifted from frontmatter `appliesTo`, 10/32 rules (including all 4 `hooks/` rules) have no owning agent, `ui-ux-agent` cannot be graph-linked as a consultant without breaking `validateAgentSkillCrossReferences`, and project-scoped `sync-skills.ts` writes machine-specific absolute paths.
- **User Value:** Eliminates user/agent friction and minimizes wasted meta-tokens so the agent spends its token budget on high-quality code and skill documentation while mechanically obeying every guardrail and rule.
- **Success Criteria:**
  - Skills (`/plan`, `/execute`, `/review`) deterministically resolve only the minimal rules, principles, and specialist agents for touched files (compact output, zero unrelated rule dumps).
  - Mechanical workflow guardrails (pre-plan readiness, branch isolation, line budgets, Conventional Commits, secrets hygiene) verify deterministically in < 100ms with compact pass/fail output.
  - Zero graph blind spots: principle body links, agent `rules:`, rule coverage, and owner vs. consultant agent–skill relationships are validated by `pnpm validate:strict`.
  - Project-scoped `sync-skills.ts` emits portable relative paths and cleans stale exported files.

## 2. Actors, Ownership & Boundaries

| Actor / System      | Permissions / Authority                                              | Boundary Touched                                                   |
| ------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------ |
| User / Maintainer   | Approves scope, ADRs, and plans at `⏸` gates; never runs boilerplate | `docs/context/`, `docs/adr/`, `docs/tasks/`                        |
| AI Coding Agents    | Silently invoke routing/gate scripts via skills; author code/docs    | `.skills/`, `.agents/`, `.rules/`, `.principles/`, `scripts/`      |
| CI / GitHub Actions | Enforces strict validation, script tests, staleness, formatting      | `.github/workflows/ci.yml`, `scripts/`, `schemas/`, `package.json` |

## 3. Scope & Non-Goals

- **In Scope (All 3 Branches Confirmed):**
  - Restrict `alwaysApply: true` strictly to the 6 universal `.rules/typescript/common/` TS hygiene rules (flip 12 layer-specific `api/` & `database/` rules to `alwaysApply: false`) and add `scripts/resolve-context.ts` (ultra-compact plain-text `RULES:`/`PRINCIPLES:`/`SPECIALISTS:` default + `--json` opt-in; `.rules/` stays inside `.context-factory/`).
  - Harden `scripts/validate.ts` graph checks: `.principles/` & `.rules/` body links + frontmatter parity, `AGENT.md` `rules:` existence & 100% rule coverage (assign 3 `common/` + 3 `api/` orphaned rules to `architect-agent` and 4 `hooks/` rules to `ui-ux-agent`), and split `skills` (owner/collaborator) vs. `consultedSkills` (lazy consultant) in `schemas/agent.schema.json` + `cross-references.ts`.
  - Fix `scripts/sync-skills.ts` portability (relative links for project-scoped submodule installs, fenced-code-block safety, `compatibility` path handling, and manifest-scoped `--clean` pruning that never deletes host-owned custom skills).
  - Add `scripts/check-gates.ts` (hard-fails invariants for `pre-plan`, `pre-execute`, `pre-ship`; warns on soft line budgets unless `--strict`) and surgically wire `resolve-context.ts`, `check-gates.ts`, and a 1-line No-Echo discipline into `plan`, `execute`, `review`, and `ship`.
  - Add minimal zero-dependency `node:test` unit tests for critical `scripts/lib/` parsers, link rewriter, and graph validators.
- **Non-Goals (Confirmed):**
  - Exporting duplicated rule copies into host `.cursor/rules/` or `.claude/rules/` (routed on demand via `resolve-context.ts` to minimize token burn).
  - Broad refactor/trim of all 10 `SKILL.md` files (surgical updates only).
  - Committing generated graph artifacts (e.g., `context-graph.json`) that add Git noise or risk context bloat.
  - Rigid JSON schemas for hand-edited host `CONTEXT.md` / `ADR` / `TASK.md` prose (lightweight frontmatter + budget checks only).
  - Building an LLM-as-judge eval harness (burns tokens; deterministic static checks only).
  - Re-introducing a compiled CLI package (ruled out by [`ADR-0003`](../../adr/ADR-0003-scripts-automation-and-cli-removal.md)).

## 4. Key Scenarios & Recovery

| Scenario                  | Trigger                                                  | Expected Outcome                                                             | Failure / Recovery                                                 |
| ------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Scoped rule routing       | `/plan`, `/execute`, or `/review` runs on touched files  | Resolver prints compact list of matching rules, principles, & specialists    | Unknown/empty diff falls back to `alwaysApply: true` core rules    |
| Mechanical gate check     | `/plan`, `/execute`, or `/ship` enters a guarded stage   | Gate script exits `0` (`OK`) or prints 1-line actionable violation & exits 1 | Agent fixes violation or stops at circuit-breaker without guessing |
| Graph drift on rule edit  | Maintainer adds/moves a rule or updates agent/principles | `pnpm validate:strict` catches body drift, orphan rules, or bad consultant   | Clear finding names exact file and missing/invalid edge            |
| Team submodule skill sync | Teammate syncs `.context-factory` into host repo         | Synced `.claude/skills/` / `.agents/skills/` use portable relative paths     | `--clean` removes deleted/renamed skills; `--dry-run` previews     |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                             | State      | Fact & Consequence                                                                                       |
| ------------------------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------------- |
| `scripts/lib/utils/markdown-links.ts:114-117`           | `verified` | Project-scoped `sync-skills.ts` rewrites asset links to machine-local absolute `factoryRoot`.            |
| `scripts/sync-skills.ts:80-118`                         | `verified` | Copies files without pruning removed skills/references or updating `compatibility` paths.                |
| `scripts/lib/loaders/context-loader.ts:113-130`         | `verified` | Skips Markdown body link checks for `.principles/` & `.rules/`, and never validates `AGENT.md` `rules:`. |
| `.principles/single-responsibility.md:12-37,77-98`      | `verified` | 5 of 8 `.principles/*.md` miss newer rules (`api-documentation`, `kysely`, `prisma`) in body.            |
| `.rules/typescript/{api,database,common}/*.md`          | `verified` | 18/32 rules set `alwaysApply: true` (6 universal `common/`, plus 12 layer-scoped `api/` & `database/`).  |
| `.agents/{architect,db,devops,pm,ui-ux}-agent/AGENT.md` | `verified` | 10 of 32 rules (incl. all 4 `hooks/` rules & `type-safety.md`) are not listed by any agent.              |
| `.skills/productivity/context/SKILL.md:15`              | `verified` | `ui-ux-agent` is written in plain backticks (unlinked) due to flat `skills:` bi-link coupling.           |
| `package.json:11-22`                                    | `verified` | Zero automated unit tests exist for `scripts/` validators, link rewriter, or staleness parser.           |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0008`](../../adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md) — Deterministic on-demand context routing, split `consultedSkills` schema & mechanical gates (`accepted`)
- **Supporting Docs:** _None needed._

## 7. Open Unknowns & Blockers

_None — all grilling branches resolved and `ADR-0008` accepted._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

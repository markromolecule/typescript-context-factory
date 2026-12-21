---
feature: per-phase-atomic-commits
date: 2026-12-21
status: ready # draft | grilling | ready | shipped | archived
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Per-Phase Atomic Commits & Grouped PR Workflow

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Currently `/execute` runs Phases `01 → N` in one dirty working tree and `/ship` creates a single catch-all commit at the end, making it hard to inspect, review, or give targeted feedback on each phase separately before or inside the grouped PR.
- **User Value:** Each completed and verified phase produces its own clean, atomic Conventional Commit on `task_branch` and all phase commits are grouped into one PR with clear per-phase commit traceability—making iteration, review, and rollback cleaner and more maintainable.
- **Success Criteria:**
  - `/execute`, `/plan`, `/ship` (`pr-workflow.md`), `templates/TASK.md`, `templates/PHASE.md`, `templates/PR.md`, and `rules/global/git-commit.md` define a consistent per-phase commit & grouped-PR contract.
  - Every phase commit obeys `rules/global/git-commit.md` (no `--no-verify`, no secrets, isolated to phase `In Scope`) and passes `check-gates.ts --gate pre-ship`.
  - All coupled agent specs (`architect-agent`, `pr-agent`), guides, and validators pass (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`).

## 2. Actors, Ownership & Boundaries

| Actor / System    | Permissions / Authority                                                | Boundary Touched                                                           |
| ----------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `architect-agent` | Owns `/plan`, `/execute`, `/test`, `/review` per-phase commit creation | `skills/productivity/{plan,execute}/`, `skills/engineering/{test,review}/` |
| `pr-agent`        | Owns `/ship` grouped PR authoring with per-phase commit traceability   | `skills/productivity/ship/`, `templates/PR.md`, `agents/pr-agent/`         |
| Maintainer / User | Reviews per-phase commits (pre-PR or in PR) and approves merge         | `task_branch` commits & grouped GitHub PR                                  |

## 3. Scope & Non-Goals

- **In Scope:**
  - Enforce **independently committable, hook-passing phases** in `skills/productivity/plan/SKILL.md` (zero broken intermediate states, zero `--no-verify`).
  - Upgrade `skills/productivity/execute/SKILL.md`, `skills/engineering/{test,review}/SKILL.md`, `skills/productivity/ship/{SKILL.md,references/pr-workflow.md}`, and `skills/productivity/context/references/handoff.md` to implement clean per-phase atomic commit boundaries:
    1. Optional initial `docs(plan)` commit for planning docs on `task_branch` before Phase 01 starts.
    2. 1 scoped Conventional Commit per verified phase (`01..N`) with commit SHA recorded in `TASK.md` / `0k-*.md`.
    3. Separate `test(...)`, `fix(...)`/`refactor(...)`, and `docs(...)` commits only when `/test`, `/review`, or `/ship` modifies files.
    4. Default **Pre-PR Review Gate (`⏸`)** after `/review` showing a per-phase commit table for local inspection/feedback before `/ship` pushes and opens **1 grouped PR** (skippable via explicit full auto-ship opt-in at `TASK.md` approval).
  - Update `templates/{TASK,PHASE,PR}.md` (Phase `Commit` SHA column + `Phase Commits` PR review table), `rules/global/git-commit.md`, `agents/{architect-agent,pr-agent}/AGENT.md`, `README.md`, `CHANGELOG.md`, and `docs/guide/{workflow-guide,architecture-and-relationships}.md`, backed by `ADR-0017`.
- **Non-Goals (Explicitly Excluded):**
  - Creating separate stacked PRs per phase (one grouped PR containing separated phase commits).
  - Adding custom commit wrapper scripts to consumer host repos (preserve native `git`/`gh` portability per `ADR-0014`).
  - Modifying or staging unrelated local edits (such as the user's uncommitted `text` → `mermaid` edit in `docs/guide/architecture-and-relationships.md`).
  - Note on Git branch: `HEAD` is on already-merged `feat/016-ship-changelog-release-and-readme-fix` (PR #20 merged); `plan` will branch from fresh `origin/main` rather than nesting.

## 4. Key Scenarios & Recovery

| Scenario                     | Trigger                               | Expected Outcome                                                             | Failure / Recovery                                                    |
| ---------------------------- | ------------------------------------- | ---------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Phase `0k` completes         | Phase `0k` verification passes        | Stages only Phase `0k` + updated `0k-*.md`/`TASK.md` → 1 Conventional Commit | Pre-commit hook fails → fix within ≤ 3 attempts (never `--no-verify`) |
| Post-phase `/test`/`/review` | Tests or review auto-fix modify files | Creates focused `test(...)` / `fix(...)` commit without muddying phase diffs | Zero changes → no empty commit created                                |
| Grouped PR via `/ship`       | All phases + checks complete          | Commits `CHANGELOG.md`/docs if changed, pushes all phase commits → 1 PR      | Audit `git log <base>..HEAD` before push; fix any bad subject         |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                        | State      | Fact & Consequence                                                                                         |
| -------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| `skills/productivity/execute/SKILL.md:25-33,42-49` | `verified` | Loops Phases `01 → N` without creating per-phase commits; delegates all committing to `/ship`.             |
| `skills/productivity/ship/SKILL.md:45-53`          | `verified` | Currently stages & commits everything at the end in Step 3 before pushing and opening PR.                  |
| `skills/productivity/plan/SKILL.md:46-51,61-63`    | `verified` | Breaks work into sequential phases; currently does not require each phase to be independently committable. |
| `templates/TASK.md:33-39`, `templates/PR.md:14-29` | `verified` | Neither `TASK.md` nor `PR.md` tracks per-phase commit SHAs/review breakdown yet.                           |
| `scripts/lib/gates/pre-ship-gate.ts:92-99`         | `verified` | Already validates every commit subject in `<base>..HEAD` against `isConventionalCommitSubject`.            |
| `rules/global/git-commit.md:40-66`                 | `verified` | Enforces atomic Conventional Commits, ≤ 72-char subjects, zero `--no-verify`, zero secrets.                |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0017`](../../adr/ADR-0017-per-phase-atomic-commits-and-pre-pr-review-gate.md) — (`accepted`) Per-phase atomic Conventional Commits, hook-safe phase slicing, and default Pre-PR Review Gate (`⏸`) before grouped PR.

## 7. Open Unknowns & Blockers

- None (all blocking unknowns resolved and `ADR-0017` accepted on `2026-12-21`).

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-21`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

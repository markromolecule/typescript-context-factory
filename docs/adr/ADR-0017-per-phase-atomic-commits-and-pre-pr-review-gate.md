---
id: ADR-0017
title: Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Pre-PR Review Gate
date: 2026-12-21
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/per-phase-atomic-commits-2026-12-21/CONTEXT.md
---

# ADR-0017: Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Pre-PR Review Gate

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Under `ADR-0004` and `ADR-0014`, `/execute` runs Phases `01 → N` in one dirty working tree and `/ship` commits everything as a single catch-all commit at the end. Reviewers cannot inspect or give targeted feedback per phase before opening the PR, and reverting or bisecting an individual phase is difficult.
- **Constraints:** Every commit on `task_branch` must satisfy `rules/global/git-commit.md` and `scripts/lib/gates/pre-ship-gate.ts:92-99` (Conventional Commit subjects, zero secrets, zero `--no-verify`). Skill files must remain `≤ 120` lines (`skill-integrity.ts:13`), and zero custom commit wrapper scripts may be added to consumer host repos (`ADR-0014`).
- **Success Condition:** Every completed phase (`01..N`) produces its own hook-passing Conventional Commit on `task_branch`, `/test`/`/review`/`/ship` emit focused commits only when files change, a default `⏸` Pre-PR Review Gate lets the user review per-phase commits locally before `/ship` groups them into one PR (unless explicit full auto-ship is opted in at `TASK.md` approval), and `templates/PR.md` maps commits back to phases.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                | How It Works                                                                                                                                                                                                                                                                                                                                                                                                               | Pros                                                                                                                                                            | Cons / Risks                                                                                                   | Best When                                                                  |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| **A. Per-Phase Atomic Commits + Default Pre-PR Review Gate (Chosen)** | `/plan` enforces independently committable (hook-passing) phases; `/execute` creates an optional `docs(plan)` commit, then 1 scoped Conventional Commit per verified phase (`01..N`) + focused `/test` & `/review` commits if modified, recording SHAs in `TASK.md`; pauses (`⏸`) before `/ship` with a Phase Commit table (skippable via explicit auto-ship at `TASK.md` approval) before grouping all commits into 1 PR. | Clean commit-per-phase diffs, `git bisect`-safe history, local per-phase review before PR, zero stacked-PR overhead, explicit auto-ship opt-in still available. | Requires `/plan` to slice phases cleanly so each phase passes pre-commit hooks without temporary broken links. | Multi-phase features needing maintainable iteration and phase-level review |
| **B. Interactive Pause After Every Single Phase**                     | Pause (`⏸`) for user feedback after every phase commit before beginning Phase `k+1`, then group into 1 PR at `/ship`.                                                                                                                                                                                                                                                                                                      | Earliest possible human feedback per phase.                                                                                                                     | Re-introduces manual turn friction between every phase, losing autonomous execution flow (`ADR-0004`).         | Exploratory spikes with unstable requirements mid-execution                |
| **C. Single Squash Commit at `/ship` (Status Quo)**                   | Keep all phases uncommitted until `/ship` creates one commit and PR.                                                                                                                                                                                                                                                                                                                                                       | Zero mid-execution commit coordination or cross-phase hook constraints.                                                                                         | Monolithic diffs obscure phase boundaries; impossible to review or revert individual phases cleanly.           | Trivial single-phase tweaks                                                |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — Per-Phase Atomic Commits, Hook-Safe Phase Slicing & Default Pre-PR Review Gate** (refining `ADR-0004` and `ADR-0014`).
- **Why:** Combines autonomous Phase `01 → N` execution speed with clean, independently reviewable per-phase Git history. Requiring hook-passing phases in `/plan` prevents broken intermediate commits and eliminates any temptation to use `--no-verify`; pausing before `/ship` by default lets maintainers inspect each phase commit (`git show <sha>`) before pushing the grouped PR, while preserving an explicit opt-in fast-forward into `/ship` when desired.
- **Governing Principles / Rules:** [`principles/single-responsibility.md`](../../principles/single-responsibility.md), [`principles/kiss.md`](../../principles/kiss.md), [`rules/global/git-commit.md`](../../rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** Atomic, bisect-safe commit history per phase, explicit SHA traceability in `TASK.md` and `templates/PR.md`, clean scoped staging (`git add <phase-files>` rather than `git add -A`), and local per-phase review before opening the grouped PR.
- **Tradeoffs / Follow-ups:** Update `skills/productivity/{plan,execute,ship}/SKILL.md`, `skills/productivity/ship/references/pr-workflow.md`, `skills/productivity/context/references/handoff.md`, `skills/engineering/{test,review}/SKILL.md`, `templates/{TASK,PHASE,PR}.md`, `rules/global/git-commit.md`, `agents/{architect-agent,pr-agent}/AGENT.md`, `README.md`, and `docs/guide/{workflow-guide,architecture-and-relationships}.md`.

## 5. Verification Criteria

- `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass with zero findings and every `SKILL.md` ≤ 120 lines.
- `plan`, `execute`, `test`, `review`, `ship`, `handoff.md`, and `templates/{TASK,PHASE,PR}.md` consistently enforce: optional `docs(plan)` commit → hook-passing per-phase commits → focused `/test`/`/review` commits → default Pre-PR Review Gate (`⏸`) → grouped PR with Phase Commits table.
- This very feature's own delivery branch demonstrates per-phase atomic commits (`docs(plan)` + Phase 01..N commits) grouped cleanly into one PR.

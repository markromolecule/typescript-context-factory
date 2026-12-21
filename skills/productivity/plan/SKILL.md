---
name: plan
description: Turn a ready, grilled CONTEXT.md handoff into an isolated Git task branch and a structured, phased implementation plan under docs/tasks/ using TASK.md and PHASE.md templates without writing production code (/plan, [PLAN]).
compatibility: Requires templates/TASK.md, templates/PHASE.md, and skills/productivity/plan/references/branching.md
---

# Phased Implementation Planning

Convert a `ready` context brief (with `grill_status: completed` or explicit `user-opted-out`) into an isolated Git branch and clear, phased task files under `docs/tasks/` for user approval. **Do not write production code during planning.**

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (phase decomposition, module boundaries, rules/principles alignment, verification steps).
- **Collaborator:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (verifies phases trace cleanly back to `CONTEXT.md` scope and non-goals).

## Output Structure

Determine the next 3-digit `<task#>` by scanning `docs/tasks/` (`001`, `002`, ...):

```text
docs/tasks/<task#>-<feature-name>-<YYYY-MM-DD>/
├── TASK.md              # Master plan from templates/TASK.md
├── 01-<desc>.md         # Phase 1 from templates/PHASE.md
└── 02-<desc>.md         # Phase 2 from templates/PHASE.md
```

## Procedure

### 1. Consume & Verify `context` Handoff (Hard Guardrail)

- Read `docs/context/CONTEXT-MAP.md` and the feature's `docs/context/<feature>-<date>/CONTEXT.md`.
- **Mechanical gate:** Run `node <factory>/scripts/check-gates.ts --gate pre-plan --context <CONTEXT.md>` and abort immediately on non-zero exit.
- **Refuse to branch or plan** unless BOTH conditions hold:
  1. `status: ready` (user confirmed Ready Gate), **and**
  2. `grill_status` is `completed` or `user-opted-out` (never `pending`; treat missing `grill_status` on legacy `ready` briefs only if Section 8 confirms grilling completed).
- If `CONTEXT.md` is missing, not `ready`, or has `grill_status: pending`, stop immediately and invoke [`context`](../context/SKILL.md) / `grill-with-docs` first—never plan from ungrilled assumptions.
- Open linked `docs/adr/ADR-NNNN-*.md` (must be `status: accepted`) and `docs/glossary.md` only for boundaries relevant to the phases.

### 2. Allocate or Reuse the Task Branch

- Follow [`references/branching.md`](./references/branching.md) to choose **Amend / Re-plan Mode** vs. **New Branch Mode**:
  - **Amend / Re-plan Mode:** If `CONTEXT.md` is already mapped to an existing `TASK.md` and unmerged `task_branch` in `CONTEXT-MAP.md` (and/or `HEAD` already matches that `task_branch`), **stay on the existing `task_branch`**, preserve its original `target_branch`, `base_commit`, and `<task#>` folder, and do **not** create a new branch.
  - **New Branch Mode:** Verify a clean working tree on a base branch (`main`/`master`/`develop`), capture `target_branch` and `base_commit`, increment `<task#>`, and run `git checkout -b <type>/<task#>-<feature-slug>`. If `HEAD` is on an already-merged or unrelated feature branch, stop and warn per `branching.md` instead of nesting branches.
- Push upstream (`git push -u origin <task_branch>`) only when authorized by the user.

### 3. Break Work into Sequential, Independently Committable Phases

- Partition the feature into small, independently verifiable phases ordered by dependency (e.g., `01-schema-and-types`, `02-data-and-service`, `03-controller-and-routes`, `04-ui-and-integration`).
- **Hook-safe slicing (`ADR-0017`):** Every phase MUST keep typecheck, validators, and pre-commit hooks green on its own so `execute` can create one clean Conventional Commit per phase without `--no-verify` or broken intermediate states.
- Select only the applicable [`rules/typescript/`](../../../rules/typescript/) and [`principles/`](../../../principles/) files for each phase by running `node <factory>/scripts/resolve-context.ts --layers <csv>` (before files exist) or `--files <in-scope-csv>` instead of scanning the full rules folder, and read the matched rules before finalizing phase boundaries.
- Keep each phase focused on one vertical slice or boundary with explicit `In Scope` / `Out of Scope` paths and exact verification commands.

### 4. Write or Amend `TASK.md`, Phase Files & Sync `CONTEXT-MAP.md`

- **New Mode:** Create `docs/tasks/<task#>-<feature-name>-<YYYY-MM-DD>/TASK.md` from [`templates/TASK.md`](../../../templates/TASK.md) (target ≤ 70 lines) and phase files `01-<desc>.md`, `02-<desc>.md`, etc. from [`templates/PHASE.md`](../../../templates/PHASE.md).
- **Amend / Re-plan Mode:** Update the existing `TASK.md` in place; keep already `done` phase files untouched as historical record, and revise or append remaining phase files (`0k-<desc>.md`).
- Update the feature's row in `docs/context/CONTEXT-MAP.md` with the `TASK.md` link and `task_branch`.
- Link to `CONTEXT.md` and accepted ADRs rather than copying requirements or ADR rationale.

### 5. Present Structured Plan & Wait for Approval (`⏸`)

- Show the user the branch name, created task folder, and a concise phase table (`Phase | File | Goal | Depends On | Verification`).
- **Stop and wait for explicit user approval** before execution starts. Offer two clear execution modes:
  1. **Default — Pre-PR Review Gate (`ADR-0017`):** `execute` creates an atomic Conventional Commit for each verified phase (`01 → N`), runs `test` and `review` (committing focused fixes only if modified), then **pauses (`⏸`) before `ship`** with a per-phase commit table so the user can review each phase locally before approving the grouped PR.
  2. **Explicit Full Auto-Ship:** Opt in at `TASK.md` approval to chain straight through `ship` (pushing all per-phase commits to `origin/<task_branch>`, opening/updating 1 grouped Conventional Commit PR via `gh`, and running bounded CI/review fix commits — never `main`, never force-push, never auto-merge, never auto-tag).

## Quality Gates

- `CONTEXT.md` verified as `status: ready` with `grill_status !== pending` and all linked ADRs `accepted`.
- Isolated `task_branch` is created and recorded in `TASK.md` and every phase file.
- Every phase has clear file boundaries, governing rules/principles, and runnable verification commands.
- Zero duplicated prose from `CONTEXT.md` or `docs/adr/` (pointers only); no production code modified.
- **No-Echo discipline:** Emit only the branch summary, phase table, and approval prompt—never restate loaded rules or templates.

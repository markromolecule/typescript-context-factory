---
name: execute
description: Autonomously execute an approved phased TASK.md from Phase 01 through Phase N on task_branch—creating one atomic Conventional Commit per verified phase, chaining test and review, and pausing at the Pre-PR Review Gate before grouped ship unless auto-ship is opted in (/execute, [EXECUTE]).
compatibility: Requires rules/global/git-commit.md, skills/productivity/plan/references/branching.md, and skills/productivity/ship/SKILL.md
tags: [execute, autonomous, delivery, workflow, commits]
---

# Autonomous Phased Execution (Per-Phase Atomic Commits)

Run an approved `docs/tasks/<NNN>-<feature>-<date>/TASK.md` continuously from **Phase 01 through Phase N** with **one atomic Conventional Commit per verified phase**, chain `test` and `review`, and pause at the **Pre-PR Review Gate (`⏸`)** so the user can inspect each phase commit before grouping them into one PR via `ship` (or chain directly into `ship` when explicit auto-ship was opted in).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (continuous phase execution, per-phase atomic commits, rule/principle adherence, circuit-breaker judgment, post-phase orchestration).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/`DESIGN.md` read-first), [`db-agent`](../../../agents/db-agent/AGENT.md) (schemas/migrations/Prisma-Kysely), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, env/secrets, deploy configs).

## Entry Guardrails (Verify Before Editing Any File)

1. **Approved Plan & Mechanical Gate:** Confirm `TASK.md` has explicit user approval (and linked `CONTEXT.md` is `status: ready`). Run `node <factory>/scripts/check-gates.ts --gate pre-execute --task <TASK.md>` and abort immediately on failure.
2. **Branch Isolation Guard:** Run `git symbolic-ref --quiet --short HEAD` per [`branching.md`](../plan/references/branching.md). It MUST exactly match `task_branch` in `TASK.md` (never `main`). Abort immediately on mismatch.
3. **Scoped Baseline & Planning Commit:** Inspect `git status --short`. Never stage or modify unrelated local user edits. If uncommitted planning docs (`CONTEXT.md`, accepted `ADR-*`, `TASK.md`, `01..N` phase files, `CONTEXT-MAP.md`) exist on `task_branch`, stage only those planning files and create an initial `docs(plan): ...` commit before Phase 01 so Phase 01's diff stays purely implementation-focused.

## Procedure (Continuous Phase 01 → Phase N Commit Loop)

### 1. Execute, Verify & Commit Each Phase Atomically

For each phase (`01-*.md`, `02-*.md`, …, `N-*.md`) whose status is not `done`:

- **Load & Read Scoped Rules First:** Read the current phase file plus every listed `Applicable Rules & Principles` file (or run `node <factory>/scripts/resolve-context.ts --files <phase-files>` / `--layers <csv>` and read matched `rules/typescript/` files) and linked ADRs **before** writing code.
- **Enforce `In Scope` / `Out of Scope`:** Edit only files within the phase's declared scope. If UI files are touched, read repo-root `DESIGN.md` and `rules/typescript/ui/frontend.md` first.
- **Verify Immediately:** Complete all phase tasks and run the phase's exact `Verification` commands (typecheck + targeted affected-module tests/validators).
- **Atomic Phase Commit (`rules/global/git-commit.md`):** Mark completed checkboxes and set Phase `0k` `status: done` in `0k-*.md` and `TASK.md`, then stage **only** Phase `0k`'s `In Scope` files + `0k-*.md` + `TASK.md` (never `git add -A` when unrelated edits exist) and create one Conventional Commit (`<type>(<scope>): <phase outcome>`, zero `--no-verify`, zero secrets).
- **Advance Automatically:** Proceed immediately to Phase `k+1` without pausing unless a circuit-breaker triggers.

### 2. Circuit-Breaker Policy (Hard Stop Only When Required)

Auto-diagnose and fix failures within scope up to **3 attempts** per failing check. **Stop and escalate ONLY when:**

1. A verification check, pre-commit hook, test, or fix still fails after **3 attempts** (report exact command, error output, and root-cause hypothesis).
2. Implementation uncovers a **new architectural fork** or **unconsidered product edge case** not covered by `CONTEXT.md` or accepted ADRs.
3. `HEAD !== task_branch`, secrets/credentials would be committed, or an unrelated dirty file conflicts with a phase's `In Scope` path.

### 3. Post-Phase Testing, Review & Pre-PR Review Gate (`⏸`)

Once Phase N is verified and committed, continue automatically:

1. **Adversarial End-to-End Testing ([`test`](../../engineering/test/SKILL.md)):** Run targeted affected-module & failure-seeking E2E tests (never weaken failing assertions). If files change, create one focused `test(<scope>): ...` commit (scoped staging).
2. **Holistic Rule & Principle Review ([`review`](../../engineering/review/SKILL.md)):** Audit `git diff <base_commit>...HEAD` against `rules/typescript/`, `principles/`, bugs, modularity, and `DESIGN.md`; auto-fix violations and re-verify (≤ 3 attempts). If files change, create one focused `fix(<scope>): ...` or `refactor(<scope>): ...` commit.
3. **Default Pre-PR Review Gate (`⏸` — Stop Before `ship`):** Unless the user explicitly opted into **full auto-ship** at `TASK.md` approval, **STOP before pushing or opening the PR** and present the **Phase Commit Review Table** (`Phase | Commit SHA | Subject | Files`) from `git log --reverse <base_commit>..HEAD`. Let the user inspect individual phase commits (`git show <sha>`), request targeted phase feedback/fixes, or confirm running [`ship`](../ship/SKILL.md) to group all commits into 1 PR.
4. **Auto-Ship Fast-Forward (Explicit Opt-In Only):** When the user explicitly approved full auto-ship in `plan`, hand off directly to [`ship`](../ship/SKILL.md) (`pr-agent`) without pausing.

## Quality Gates

- Active branch matches `task_branch` throughout; `main` is never touched; unrelated local edits are never staged.
- Every phase (`01`..`N`) is `done`, hook-verified, and isolated in its own Conventional Commit (`rules/global/git-commit.md`, zero `--no-verify`).
- Post-phase `test` and `review` commits are created only when files change; default Pre-PR Review Gate pauses with a clear Phase Commit table unless full auto-ship was explicitly authorized.
- **No-Echo discipline:** Never restate loaded rules, templates, or unchanged files—emit only edits, compact status verdicts, and the Phase Commit table.

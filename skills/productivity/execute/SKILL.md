---
name: execute
description: Autonomously execute an approved phased TASK.md continuously from Phase 01 through Phase N on the isolated task_branch with per-phase targeted verification, 3-attempt circuit-breakers, and automatic handoff to test, review, and ship (/execute, [EXECUTE]).
compatibility: Requires skills/productivity/plan/references/branching.md and skills/productivity/ship/SKILL.md
tags: [execute, autonomous, delivery, workflow]
---

# Autonomous Phased Execution

Run an approved `docs/tasks/<NNN>-<feature>-<date>/TASK.md` continuously from **Phase 01 through Phase N** with zero manual inter-phase nudges, then automatically chain end-of-plan testing, rule/principle review, documentation, and branch shipping.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (continuous phase execution, rule/principle adherence, circuit-breaker judgment, post-phase orchestration).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/DESIGN.md read-first), [`db-agent`](../../../agents/db-agent/AGENT.md) (schemas/migrations/Prisma-Kysely), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, env/secrets, deploy configs).

## Entry Guardrails (Verify Before Editing Any File)

1. **Approved Plan & Mechanical Gate:** Confirm `TASK.md` has explicit user approval (and linked `CONTEXT.md` is `status: ready`). Run `node <factory>/scripts/check-gates.ts --gate pre-execute --task <TASK.md>` and abort immediately on failure.
2. **Branch Isolation Guard:** Run `git symbolic-ref --quiet --short HEAD` per [`branching.md`](../plan/references/branching.md). It MUST exactly match `task_branch` in `TASK.md` (never `main`). Abort immediately on mismatch.
3. **Clean Baseline:** Confirm no unrelated dirty files exist outside the current task's scope.

## Procedure (Continuous Phase 01 → Phase N Loop)

### 1. Execute Phases Sequentially Without Pausing

For each phase (`01-*.md`, `02-*.md`, …, `N-*.md`) whose status is not `done`:

- **Load & Read Scoped Rules First:** Read the current phase file plus every listed `Applicable Rules & Principles` file (or run `node <factory>/scripts/resolve-context.ts --files <phase-files>` / `--layers <csv>` and read each matched `rules/typescript/` file) and linked ADRs **before** writing TypeScript code—never dump unrelated repo rules.
- **Enforce `In Scope` / `Out of Scope`:** Edit only files within the phase's declared scope. If UI files are touched, read repo-root `DESIGN.md` and `rules/typescript/ui/frontend.md` first.
- **Implement & Verify Immediately:** Complete all phase tasks, then run the phase's exact `Verification` commands (typecheck + targeted tests for affected modules only—avoid spraying unrelated test clutter).
- **Record Progress & Advance Automatically:** Mark completed checkboxes and set phase `status: done` in `0k-*.md` and `TASK.md`, then **immediately proceed to Phase `k+1`** without stopping to ask the user.

### 2. Circuit-Breaker Policy (Hard Stop Only When Required)

Auto-diagnose and fix failures within scope up to **3 attempts** per failing check. **Stop and escalate to the user ONLY when:**

1. A verification check, test, or fix still fails after **3 attempts** (report exact command, error output, and root-cause hypothesis).
2. Implementation uncovers a **new architectural fork** or **unconsidered product edge case** not covered by `CONTEXT.md` or accepted ADRs (route to `adr` / `context` rather than guessing).
3. `HEAD !== task_branch`, unrelated dirty files appear, or secrets/credentials would be committed.

### 3. Automatic End-of-Plan Delivery Chain

Once Phase N passes its verification checks, **do not stop**—automatically run the post-phase pipeline in order:

1. **Adversarial End-to-End Testing ([`test`](../../engineering/test/SKILL.md)):** Run targeted affected-module & failure-seeking E2E tests (never weaken failing assertions).
2. **Holistic Rule & Principle Review ([`review`](../../engineering/review/SKILL.md)):** Audit the full branch diff against `rules/typescript/`, `principles/`, bugs, modularity/scalability, and `DESIGN.md`; auto-fix violations and re-run affected tests (≤ 3 attempts).
3. **Document, Ship & Verify PR ([`ship`](../ship/SKILL.md) via `pr-agent`):** Update/generate host-first API & feature documentation, run local preflight checks, push Conventional Commit(s) to `origin/<task_branch>`, open/update the PR from `templates/PR.md`, watch & iterate on CI/CD and actionable PR reviews (≤ 3 cycles), and stop cleanly at Merge-Ready.

## Quality Gates

- Active branch matches `task_branch` throughout execution; `main` is never touched.
- Every phase (`01`..`N`) is marked `done` with its declared verification commands passing.
- Zero manual pauses between phases unless a circuit-breaker triggers.
- Full post-phase chain (`test → review → ship`) completes before reporting final results to the user.
- **No-Echo discipline:** Never restate loaded rules, templates, or unchanged files—emit only code/doc edits and compact status verdicts.

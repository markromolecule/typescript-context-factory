---
id: ADR-0004
title: Autonomous Post-Plan Delivery Pipeline (execute -> test -> review -> ship)
date: 2026-12-17
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/autonomous-delivery-pipeline-2026-12-17/CONTEXT.md
---

# ADR-0004: Autonomous Post-Plan Delivery Pipeline (`execute → test → review → ship`)

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** The factory workflow ends at `plan` (`TASK.md`), creating manual friction between phases and leaving post-implementation testing, TypeScript rule/principle review, API/feature documentation, and branch shipping ad-hoc.
- **Constraints:** Preserve mandatory pre-plan `⏸` stop gates (`grill-with-docs`, `adr`, `context` Ready Gate, `plan` approval); keep every `SKILL.md` ≤ 120 lines with zero orphaned `references/` (`skill-integrity.ts:12`); satisfy strict bidirectional `AGENT.md` ↔ `SKILL.md` links (`cross-references.ts:88-144`); enforce `git-commit.md` safety (no force-push, no `--no-verify`, never push to `main`).
- **Success Condition:** Approving `TASK.md` triggers a continuous, low-friction Phase 01 → N execution loop followed by targeted adversarial E2E testing, holistic rule/principle review with auto-fixes, host-first API/feature docs, and clean commit + push to `origin/<task_branch>`, with hard 3-attempt circuit-breakers.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                  | How It Works                                                                                                                                                                                                       | Pros                                                                                                                                                                  | Cons / Risks                                                             | Best When                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| **A. 4 Modular Auto-Orchestrated Skills + Core Agents** | Add `execute`, `test` (+ `references/`), `review` (+ `references/`), and `ship` (+ `.templates/FEATURE-DOC.md`) owned by `architect-agent` (`pm-agent` collab on `ship`); `execute` chains all stages continuously | Zero-friction end-to-end run after `TASK.md` approval _and_ standalone `/test`, `/review`, `/ship`; clean ≤120-line separation; no premature `devops-agent` authoring | Adds 4 skill entries (total 10 skills) and updates core `AGENT.md` files | Teams wanting autonomous post-plan delivery plus standalone test/review tools   |
| **B. Single Monolithic `execute` Skill**                | Pack Phase 01 → N loop, testing, review, documentation, and git shipping into 1 `execute/SKILL.md` with 4 `references/` files                                                                                      | Minimal `/` menu footprint (only +1 skill)                                                                                                                            | Cannot invoke `/test`, `/review`, or `/ship` independently on hotfixes   | Minimalist repos where every change always runs the full `context → plan` flow  |
| **C. 5 Skills + Activate `devops-agent` Now**           | Split `document` into a 5th skill and author `.agents/devops-agent/` (`AGENT.md` + `prompts/`) to own `ship`                                                                                                       | Strict separation of docs and DevOps ownership                                                                                                                        | Prematurely expands agent surface and prompt maintenance (violates KISS) | Larger repos with active infra/deployment skills already needing `devops-agent` |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option A — 4 Modular Auto-Orchestrated Skills (`execute`, `test`, `review`, `ship`) + Lean Core-Agent Ownership.**
- **Why:** Balances KISS and composability—approving `TASK.md` runs `execute (Phase 01 → N with targeted per-phase checks) → test (adversarial E2E & edge-case discovery without codebase clutter) → review (holistic `.rules/typescript/`&`.principles/`audit + auto-fix) → ship (host-first API/feature docs +`.templates/FEATURE-DOC.md`fallback + Conventional Commit & push to`origin/<task_branch>`)` in one continuous flow, while keeping `/test`, `/review`, and `/ship` reusable standalone. Hard 3-attempt circuit-breakers and `HEAD === task_branch` guards prevent runaway loops or unsafe pushes.
- **Governing Principles / Rules:** [`.principles/kiss.md`](../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.rules/global/1-3-1-rule.md`](../../.rules/global/1-3-1-rule.md), [`.rules/global/git-commit.md`](../../.rules/global/git-commit.md).

## 4. Consequences & Migration Impact

- **Positive:** Eliminates manual phase-to-phase nudging; codifies failure-seeking E2E testing (never weakening failing tests); guarantees rule/principle compliance and endpoint documentation before shipping; keeps total skills compact (10).
- **Tradeoffs / Follow-ups:** `plan/SKILL.md` must explicitly state that approving `TASK.md` pre-authorizes commits and pushes to `origin/<task_branch>` (never `main`); `architect-agent` and `pm-agent` `AGENT.md` + `prompts/` must sync bidirectional skill links; `devops-agent` and `db-agent` stay unauthored future stubs.

## 5. Verification Criteria

- Every new/updated `SKILL.md` is ≤ 120 lines, has valid `agents/openai.yaml`, and links all files under its `references/` folder.
- `pnpm typecheck`, `pnpm format:check`, `pnpm validate:strict`, `pnpm check:staleness`, and `pnpm sync-skills -- --targets all --dry-run` all pass with zero findings.
- `.evals/` includes scenarios verifying continuous Phase 01 → N execution, 3-attempt circuit-breaker escalation, failure-seeking E2E testing (no weakened assertions), endpoint documentation before shipping, and `task_branch`-only push enforcement.

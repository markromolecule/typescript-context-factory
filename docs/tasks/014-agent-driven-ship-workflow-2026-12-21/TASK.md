---
title: "Agent-Driven ship & Automated PR/CI Verification Workflow"
type: task
task_id: "014"
status: done # draft | approved | in-progress | done
created: "2026-12-21"
context_brief: "../../context/agent-driven-ship-workflow-2026-12-21/CONTEXT.md"
target_branch: "main"
task_branch: "feat/014-agent-driven-ship-workflow"
base_commit: "8e4fc7a"
tags: [task, ship, pr-agent, workflow, template]
---

# 014: Agent-Driven `ship` & Automated PR/CI Verification Workflow

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/agent-driven-ship-workflow-2026-12-21/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0014`](../../adr/ADR-0014-pr-agent-and-zero-script-ship-ci-loop.md)
- **Governing Rules & Principles:** [`rules/global/git-commit.md`](../../../rules/global/git-commit.md), [`rules/global/1-3-1-rule.md`](../../../rules/global/1-3-1-rule.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                 |
| ------------- | ------------------------------------- |
| Target Branch | `main`                                |
| Task Branch   | `feat/014-agent-driven-ship-workflow` |
| Base Commit   | `8e4fc7a`                             |

## 3. Phases

| Phase | File                                                                     | Goal                                                                        | Depends On | Verification                                                                    | Status |
| ----- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------- | ------ |
| `01`  | [`01-pr-template-and-agent.md`](./01-pr-template-and-agent.md)           | Add `templates/PR.md` + `agents/pr-agent/AGENT.md` and sync agent roles     | `—`        | `pnpm validate:strict` (after Phase 02 links) / schema + agent integrity checks | `done` |
| `02`  | [`02-ship-skill-and-pr-workflow.md`](./02-ship-skill-and-pr-workflow.md) | Add `ship/references/pr-workflow.md` and upgrade `ship/SKILL.md` + metadata | `01`       | `pnpm validate:strict && pnpm sync-skills -- --targets all --dry-run`           | `done` |
| `03`  | [`03-docs-indexes-and-evals.md`](./03-docs-indexes-and-evals.md)         | Sync handoff, guides, README indexes, and `autonomous-delivery` eval suite  | `02`       | `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`      | `done` |

## 4. Risks & Blockers

- Bidirectional `AGENT.md ↔ SKILL.md` links (`agent-skill-links.ts`) require `pr-agent`, `architect-agent`, `pm-agent`, `devops-agent`, and `ship/SKILL.md` to match exactly; verified together in Phase 02.
- `ship/SKILL.md` must stay ≤ 120 lines while linking `templates/PR.md`, `templates/FEATURE-DOC.md`, and `references/pr-workflow.md`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/014-agent-driven-ship-workflow`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm test`, `pnpm validate:strict`, `pnpm format:check`)
- [x] Ready to open PR from `feat/014-agent-driven-ship-workflow` into `main`

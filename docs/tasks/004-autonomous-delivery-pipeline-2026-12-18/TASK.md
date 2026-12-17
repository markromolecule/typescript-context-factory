---
title: "Autonomous Post-Plan Delivery Pipeline (execute, test, review, ship)"
type: task
task_id: "004"
status: done # draft | approved | in-progress | done
created: "2026-12-18"
context_brief: "../../context/autonomous-delivery-pipeline-2026-12-17/CONTEXT.md"
target_branch: "main"
task_branch: "feat/004-autonomous-delivery-pipeline"
base_commit: "14f3017"
tags: [task, skills, execute, test, review, ship]
---

# 004: Autonomous Post-Plan Delivery Pipeline (`execute`, `test`, `review`, `ship`)

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/autonomous-delivery-pipeline-2026-12-17/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0004`](../../adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md)
- **Governing Rules & Principles:** [`git-commit.md`](../../../.rules/global/git-commit.md), [`1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md), [`api/testing.md`](../../../.rules/typescript/api/testing.md), [`testing-data-access-layer.md`](../../../.rules/typescript/database/testing-data-access-layer.md), [`pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../.principles/kiss.md), [`single-responsibility.md`](../../../.principles/single-responsibility.md)

## 2. Branch Allocation

| Field         | Value                                   |
| ------------- | --------------------------------------- |
| Target Branch | `main`                                  |
| Task Branch   | `feat/004-autonomous-delivery-pipeline` |
| Base Commit   | `14f3017`                               |

## 3. Phases

| Phase | File                                                                                                         | Goal                                                                                      | Depends On | Verification                                                                                                                         | Status |
| ----- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `01`  | [`01-feature-doc-template-and-execute-ship-skills.md`](./01-feature-doc-template-and-execute-ship-skills.md) | Add `.templates/FEATURE-DOC.md` and author `execute` & `ship` skills (+ agent bi-links)   | `—`        | `wc -l .skills/productivity/*/SKILL.md && pnpm validate:strict && pnpm format:check`                                                 | `done` |
| `02`  | [`02-adversarial-test-and-review-skills.md`](./02-adversarial-test-and-review-skills.md)                     | Author `test` (+ `adversarial-testing.md`) and `review` (+ `review-checklist.md`) skills  | `01`       | `wc -l .skills/engineering/*/SKILL.md && pnpm validate:strict && pnpm format:check`                                                  | `done` |
| `03`  | [`03-workflow-handoff-and-agent-alignment.md`](./03-workflow-handoff-and-agent-alignment.md)                 | Update `plan`, `handoff.md`, and `architect-agent` / `pm-agent` prompts for auto delivery | `01`–`02`  | `pnpm validate:strict && pnpm format:check`                                                                                          | `done` |
| `04`  | [`04-guides-indexes-evals-and-verification.md`](./04-guides-indexes-evals-and-verification.md)               | Update `.skills/README.md`, `HOME.md`, add delivery eval suite, and run full checks       | `01`–`03`  | `pnpm typecheck && pnpm format:check && pnpm validate:strict && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run` | `done` |

## 4. Risks & Blockers

- Every new and edited `SKILL.md` must stay ≤ 120 lines (`skill-integrity.ts:12`), include valid `agents/openai.yaml`, and link every file under its `references/` folder.
- `cross-references.ts` strictly enforces bidirectional `AGENT.md` `skills` ↔ `SKILL.md` links; update `AGENT.md` `skills` in Phases 01 and 02 alongside each newly authored skill so `pnpm validate:strict` stays green at every phase boundary.
- Keep `execute` → `test` → `review` → `ship` links mutually consistent so `scripts/sync-skills.ts` rewrites all cross-skill references accurately.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/004-autonomous-delivery-pipeline`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm format:check`, `pnpm validate:strict`, `pnpm check:staleness`)
- [x] Ready to open PR from `feat/004-autonomous-delivery-pipeline` into `main`

---
title: "Enforcing grill-with-docs in context/adr & Core Agent Alignment"
type: task
task_id: "002"
status: done # draft | approved | in-progress | done
created: "2026-12-17"
context_brief: "../../context/grill-context-agent-alignment-2026-12-17/CONTEXT.md"
target_branch: "main"
task_branch: "feat/002-grill-context-agent-alignment"
base_commit: "eee9f01"
tags: [task, context, grill-with-docs, adr, agents]
---

# 002: Enforcing `grill-with-docs` in `context`/`adr` & Core Agent Alignment

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`](../../context/grill-context-agent-alignment-2026-12-17/CONTEXT.md)
- **Accepted ADRs:** [`ADR-0002`](../../adr/ADR-0002-workflow-grill-gates-and-agent-alignment.md)
- **Governing Rules & Principles:** [`1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md), [`pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`single-responsibility.md`](../../../.principles/single-responsibility.md), [`open-closed.md`](../../../.principles/open-closed.md), [`kiss.md`](../../../.principles/kiss.md)

## 2. Branch Allocation

| Field         | Value                                    |
| ------------- | ---------------------------------------- |
| Target Branch | `main`                                   |
| Task Branch   | `feat/002-grill-context-agent-alignment` |
| Base Commit   | `eee9f01`                                |

## 3. Phases

| Phase | File                                                                                             | Goal                                                                                    | Depends On | Verification                                                                                                                   | Status |
| ----- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------ | ------ |
| `01`  | [`01-context-template-and-workflow-skills.md`](./01-context-template-and-workflow-skills.md)     | Add `grill_status` template field & hard stop-and-wait gates across workflow skills     | `—`        | `wc -l .skills/*/*/SKILL.md && pnpm validate && pnpm format:check`                                                             | `done` |
| `02`  | [`02-core-agent-prompts-and-skill-alignment.md`](./02-core-agent-prompts-and-skill-alignment.md) | Align `pm-agent`↔`adr` bi-link, add `prompts/` parity for `pm` & `architect` agents     | `01`       | `pnpm validate && pnpm format:check`                                                                                           | `done` |
| `03`  | [`03-agent-integrity-validator.md`](./03-agent-integrity-validator.md)                           | Implement `agent-integrity.ts` validator for registered agent prompts & relative links  | `02`       | `pnpm typecheck && pnpm build && pnpm validate`                                                                                | `done` |
| `04`  | [`04-evals-guide-and-full-verification.md`](./04-evals-guide-and-full-verification.md)           | Update `context-to-plan` evals, `HOME.md` usage guide, and run full factory check suite | `01`–`03`  | `pnpm typecheck && pnpm build && pnpm format:check && pnpm validate && node dist/cli/index.js install --targets all --dry-run` | `done` |

## 4. Risks & Blockers

- Every edited `SKILL.md` must remain ≤ 120 lines (`skill-integrity.ts:12`) and link all files under its `references/` folder.
- Adding the `pm-agent` link in `adr/SKILL.md` and `.skills/productivity/adr/SKILL.md` in `pm-agent/AGENT.md` must happen together in Phase 02 to satisfy `cross-references.ts` bidirectional validation.
- Phase 03's `agent-integrity.ts` must only inspect discovered registered agents (`AGENT.md` present) so empty stub dirs (`.agents/db-agent/`, `.agents/devops-agent/`) do not cause false failures.
- Pre-existing baseline: 8 `.principles/*.md` files currently report `/sources: must NOT have fewer than 1 items` under `pnpm validate:strict`; verify zero findings across all agents, skills, rules, evals, and indexes via `pnpm validate`.

## 5. Approval & Completion Gate

- [x] Task branch created and verified (`feat/002-grill-context-agent-alignment`)
- [x] User approved phase breakdown before `execute` starts
- [x] All phases verified with passing commands (`pnpm typecheck`, `pnpm build`, `pnpm format:check`, `pnpm validate`)
- [x] Ready to open PR from `feat/002-grill-context-agent-alignment` into `main`

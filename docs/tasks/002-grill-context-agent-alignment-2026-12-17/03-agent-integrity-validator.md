---
title: "Agent Integrity Validator for Registered Agent Prompts & Links"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/002-grill-context-agent-alignment"
base_commit: "eee9f01"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, validator, typescript]
---

# Phase 03: Agent Integrity Validator for Registered Agent Prompts & Links

## Objective

- Add a focused `agent-integrity.ts` validator mirroring `skill-integrity.ts` so `pnpm validate:strict` verifies required `prompts/` files and relative Markdown links across every registered `.agents/<name>/AGENT.md`.

## Prerequisites

- Phase 02 completed (`pm-agent`, `architect-agent`, and `ui-ux-agent` all have `prompts/system-prompt.md` and `prompts/subagent-invocation.md`).
- Active branch must match `feat/002-grill-context-agent-alignment` before editing files.

## Scope & Files

- **In Scope:**
  - `app/src/validators/agent-integrity.ts` — new validator module (`validateAgentIntegrity`) checking:
    1. Every relative Markdown link in `AGENT.md` resolves to an existing path.
    2. `prompts/system-prompt.md` and `prompts/subagent-invocation.md` exist and are non-empty.
    3. Every relative Markdown link inside `prompts/*.md` resolves to an existing path.
  - `app/src/loaders/context-loader.ts` — invoke `validateAgentIntegrity` in the `kind === "agent"` branch (mirroring `validateSkillIntegrity`).
  - `app/src/index.ts` — export `validateAgentIntegrity` and its result type.
- **Out of Scope:**
  - Changing `schemas/agent.schema.json` or `app/src/loaders/document-discovery.ts` (empty stub dirs like `.agents/db-agent/` have no `AGENT.md` and remain safely ignored).
  - Modifying `cross-references.ts` or `skill-integrity.ts`.
- **Applicable Rules & Principles:** [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/open-closed.md`](../../../.principles/open-closed.md).

## Tasks

- [x] `03.1` — Create `app/src/validators/agent-integrity.ts` reusing `pathExists`, `toPosixRelative`, and `extractRelativeMarkdownLinks` with strict TypeScript types (`readonly SchemaFinding[]`, no `any`).
- [x] `03.2` — Wire `validateAgentIntegrity` into `validateMarkdownDocument` inside `app/src/loaders/context-loader.ts` for `kind === "agent"`.
- [x] `03.3` — Re-export `validateAgentIntegrity` and `AgentIntegrityResult` from `app/src/index.ts`.

## Verification

- **Checks:** `pnpm typecheck && pnpm build && pnpm format:check && pnpm validate:strict`
- **Test Cases:**
  - Happy path: all 3 registered agents (`pm-agent`, `architect-agent`, `ui-ux-agent`) pass with zero findings; empty `.agents/db-agent/` and `.agents/devops-agent/` dirs do not error.
  - Failure check (manual dry test): temporarily introduce a broken relative link or missing prompt file and confirm `pnpm validate:strict` exits non-zero with exact `instancePath` and file path, then revert.

## Risks & Rollback

- Keep `agent-integrity.ts` scoped strictly to registered agents discovered by `document-discovery.ts` (`AGENT.md` present) so future empty stub folders do not fail CI. Rollback via `git rm app/src/validators/agent-integrity.ts && git checkout -- app/src/loaders/context-loader.ts app/src/index.ts`.

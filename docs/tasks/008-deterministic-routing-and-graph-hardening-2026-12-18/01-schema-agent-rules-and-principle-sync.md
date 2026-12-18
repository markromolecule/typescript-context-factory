---
title: "Schema Split, Agent Rule Coverage, alwaysApply Cleanup & Principle Body Parity"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "feat/008-deterministic-routing-and-graph-hardening"
base_commit: "be1d151"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, schema, agents, rules, principles]
---

# Phase 01: Schema Split, Agent Rule Coverage, `alwaysApply` Cleanup & Principle Body Parity

## Objective

- Establish clean, accurate metadata across schemas, agents, rules, principles, and skill links so downstream validators and routing scripts operate on a 100% truthful graph.

## Prerequisites

- None.
- Active branch must match `feat/008-deterministic-routing-and-graph-hardening` before editing files.

## Scope & Files

- **In Scope:**
  - `schemas/agent.schema.json` — add optional `consultedSkills` array (`string[]`, unique items) alongside `skills`.
  - `.agents/{architect,db,devops,pm,ui-ux}-agent/AGENT.md` — separate `skills` (owner/collaborator) vs. `consultedSkills` (lazy consultant), assign 6 orphaned `common/`+`api/` rules to `architect-agent` and 4 `hooks/` rules to `ui-ux-agent`.
  - `.rules/typescript/{api,database}/*.md` (12 rules currently `alwaysApply: true`) — set `alwaysApply: false` so only the 6 universal `common/` TS rules remain `alwaysApply: true`.
  - `.principles/{dependency-inversion,interface-segregation,kiss,law-of-demeter-tell-dont-ask,single-responsibility}.md` — sync missing `## Cross-References` links with frontmatter `appliesTo` and fix plain-text `skills/refactor` reference.
  - `.skills/{productivity/context,productivity/adr,productivity/execute,engineering/grill-with-docs,engineering/review}/SKILL.md` — convert unlinked `` `ui-ux-agent` `` consultant mentions into real relative Markdown links to `../../../.agents/ui-ux-agent/AGENT.md`.
- **Out of Scope:**
  - Validator TypeScript changes (Phase 02), new routing/gate scripts (Phase 03), and skill No-Echo / script wiring (Phase 04).
- **Applicable Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md).

## Tasks

- [x] `01.1` — Add `consultedSkills` to `schemas/agent.schema.json`.
- [x] `01.2` — Update `.agents/*/AGENT.md` to split `skills` vs. `consultedSkills` and cover all 32 rules across agents.
- [x] `01.3` — Flip the 12 layer-specific `api/` & `database/` rules from `alwaysApply: true` to `alwaysApply: false`.
- [x] `01.4` — Sync `## Cross-References` in the 5 drifted `.principles/*.md` files with their frontmatter `appliesTo` and link `refactor/SKILL.md` cleanly.
- [x] `01.5` — Replace backtick-only `ui-ux-agent` consultant mentions in `context`, `adr`, `grill-with-docs`, `execute`, and `review` `SKILL.md` files with real relative Markdown links (keeping every `SKILL.md` ≤ 120 lines).

## Verification

- **Checks:** `pnpm validate:strict` (note: during Phase 01, ensure temporary compatibility or pair `cross-references.ts` `consultedSkills` recognition cleanly in Phase 02; verify JSON schema compilation and line budgets `≤ 120`).
- **Test Cases:** All 6 `common/` universal rules have `alwaysApply: true`, 12 `api/`+`database/` layer rules have `alwaysApply: false`, 32/32 rules are referenced by ≥ 1 agent, and 8/8 `.principles/*.md` bodies match frontmatter `appliesTo`.

## Risks & Rollback

- Moving `db-agent` / `devops-agent` / `ui-ux-agent` consulted skills out of `skills:` before updating `cross-references.ts` will be flagged by the old validator until Phase 02 immediately follows; keep Phase 01 → Phase 02 contiguous before committing.

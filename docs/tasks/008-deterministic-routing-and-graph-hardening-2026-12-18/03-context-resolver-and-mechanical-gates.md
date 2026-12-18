---
title: "Deterministic Context Resolver & Mechanical Workflow Gate Checker"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/008-deterministic-routing-and-graph-hardening"
base_commit: "be1d151"
status: done # planned | in-progress | done
created: "2026-12-18"
tags: [task, phase, routing, gates, token-efficiency]
---

# Phase 03: Deterministic Context Resolver & Mechanical Workflow Gate Checker

## Objective

- Add two ultra-fast, zero-dependency native TypeScript scripts (`scripts/resolve-context.ts` and `scripts/check-gates.ts`) that offload rule discovery and mechanical workflow guardrails from LLM prompts into compact, deterministic outputs.

## Prerequisites

- Phase 02 completed.
- Active branch must match `feat/008-deterministic-routing-and-graph-hardening` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/routing/glob.ts` — lean zero-dependency glob matcher supporting `*`, `**`, `?`, and POSIX path matching for rule `appliesTo` patterns.
  - `scripts/lib/routing/context-resolver.ts` — loads `.rules/` & `.agents/` frontmatter on demand (zero committed graph file), matches input files (or `git diff --name-only <base>...HEAD`) against `appliesTo` globs + `alwaysApply: true` core rules, resolves governing `.principles/`, and determines triggered lazy specialist agents (`db-agent`, `ui-ux-agent`, `devops-agent`).
  - `scripts/resolve-context.ts` — CLI entrypoint (`--files <csv>`, `--diff <base>`, `--no-always`, `--json`, `-h`) defaulting to compact plain-text `RULES:` / `PRINCIPLES:` / `SPECIALISTS:` output.
  - `scripts/lib/gates/workflow-gates.ts` — pure/reusable gate checkers:
    - `pre-plan`: verifies `CONTEXT.md` `status: ready`, `grill_status !== pending`, linked ADRs `status: accepted`; warns (or fails under `--strict`) on line budgets (`CONTEXT.md > 120`, `CONTEXT-MAP.md > 60`, `ADR > 80`).
    - `pre-execute`: verifies `HEAD === task_branch !== main/master` and `TASK.md` `status` (`approved` / `in-progress`); warns on `TASK.md > 70` lines.
    - `pre-ship`: verifies `HEAD === task_branch !== main/master`, Conventional Commit subjects on `<base_commit>..HEAD` per `.rules/global/git-commit.md`, and zero staged `.env`/secret files.
  - `scripts/check-gates.ts` — CLI entrypoint (`--gate <pre-plan|pre-execute|pre-ship>`, `--context <path>`, `--task <path>`, `--base <ref>`, `--strict`, `--json`, `-h`) emitting 1-line `PASS` or concise actionable findings.
  - `package.json` — add convenience scripts (`resolve:context`, `check:gates`).
- **Out of Scope:**
  - Modifying `SKILL.md` files, adding unit tests, or updating CI/READMEs (Phase 04).
- **Applicable Rules & Principles:** [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.rules/global/git-commit.md`](../../../.rules/global/git-commit.md).

## Tasks

- [x] `03.1` — Implement `scripts/lib/routing/glob.ts` and `scripts/lib/routing/context-resolver.ts` (zero-dependency, deterministic sorting, host-repo-aware relative path resolution).
- [x] `03.2` — Implement `scripts/resolve-context.ts` with compact plain-text default and `--json` output.
- [x] `03.3` — Implement `scripts/lib/gates/workflow-gates.ts` and `scripts/check-gates.ts` for `pre-plan`, `pre-execute`, and `pre-ship` with hard-fail invariants vs. soft line-budget warnings (`--strict` escalates warnings).
- [x] `03.4` — Wire `resolve:context` and `check:gates` in `package.json`.

## Verification

- **Checks:** `pnpm typecheck && node scripts/resolve-context.ts --files src/orders/order.service.ts,prisma/schema.prisma && node scripts/check-gates.ts --gate pre-plan --context docs/context/deterministic-routing-and-graph-hardening-2026-12-18/CONTEXT.md`
- **Test Cases:** Service + Prisma input resolves `service-layer.md`, `schema-db.md`, universal `common/` rules, governing principles, and `db-agent` (not `ui-ux-agent`); `pre-plan` exits `0` on ready `CONTEXT.md`.

## Risks & Rollback

- Ensure `resolve-context.ts` and `check-gates.ts` work cleanly both inside `typescript-context-factory` AND when invoked from a host repo via `node .context-factory/scripts/...` (separate `factoryRoot` vs. `process.cwd()`).

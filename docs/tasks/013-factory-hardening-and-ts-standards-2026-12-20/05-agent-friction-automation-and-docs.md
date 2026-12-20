---
title: "Agent-Driven Friction Automation, Streamlined Skills & Guide Sync"
type: phase
parent: "./TASK.md"
phase: "05"
task_branch: "feat/013-factory-hardening-and-ts-standards"
base_commit: "7e02357"
status: done
created: "2026-12-20"
tags: [task, phase, automation, docs]
---

# Phase 05: Agent-Driven Friction Automation, Streamlined Skills & Guide Sync

## Objective

- Reduce user↔skill friction by wiring agent-runnable automation (`bootstrap-host.ts`, auto-routing, auto-gates, auto-archival, streamlined pre-plan confirmations) and synchronizing all guides, skills, evals, and READMEs.

## Prerequisites

- Phases 02, 03, and 04 completed.
- Active branch must match `feat/013-factory-hardening-and-ts-standards` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/sync/host-bootstrap.ts` & `scripts/bootstrap-host.ts` (new, plus `package.json` `bootstrap:host`) — idempotent agent/user helper that syncs skills via `lib/sync/skill-sync.ts` and safely scaffolds or verifies lean host `AGENTS.md` + `CLAUDE.md` pointers without overwriting custom host prose.
  - `AGENTS.md`, `skills/productivity/{context,plan,execute,ship}/SKILL.md`, `skills/productivity/context/references/handoff.md`, `skills/engineering/{grill-with-docs,review,test}/SKILL.md` — ensure agents auto-run `resolve-context.ts`, `check-gates.ts`, `sync-indexes.ts`, `archive-context.ts`, and `bootstrap-host.ts`; combine Scope + Ready confirmation into one turn when zero ADR forks exist (keeping mandatory pauses on grilling, ADRs, and final `TASK.md` approval); stay ≤ 120 lines per `SKILL.md`.
  - `docs/guide/{README,submodule-setup,workflow-guide,architecture-and-relationships,maintenance}.md`, `README.md`, `docs/README.md`, `scripts/README.md` — remove `HOME.md` links, update stale ADR lists (`ADR-0001`..`ADR-0013`) and `.agents/` typo, document `bootstrap-host.ts`, `archive-context.ts`, and unified TS rules cleanly.
  - `evals/{context-to-plan,autonomous-delivery}/eval.json` — align assertions with streamlined Ready Gate & archival step where applicable.
  - `scripts/tests/` — add unit tests for `host-bootstrap.ts` (fresh host, existing custom `AGENTS.md` non-destructive check, `--dry-run`, idempotency).
- **Out of Scope:**
  - Pushing or creating PR (handled during post-plan `/ship`).
- **Applicable Rules & Principles:** [`ADR-0012`](../../adr/ADR-0012-single-source-agents-and-graph-sync.md), [`ADR-0013`](../../adr/ADR-0013-context-map-archival-and-scoped-routing.md), [`pragmatic-design.md`](../../../rules/typescript/common/pragmatic-design.md), [`kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 05.1 — Implement `scripts/lib/sync/host-bootstrap.ts` and `scripts/bootstrap-host.ts` with idempotent, non-destructive host `AGENTS.md`/`CLAUDE.md` + skill sync logic and unit tests.
- [x] 05.2 — Update `AGENTS.md`, `skills/`, and `evals/` for automatic script execution (routing, gates, graph/index sync, archival) and streamlined zero-ADR Ready Gate confirmation (keeping every `SKILL.md` ≤ 120 lines).
- [x] 05.3 — Update all `docs/guide/*.md`, `README.md`, `docs/README.md`, and `scripts/README.md`, run `pnpm sync:indexes` and `pnpm format`, and pass the full verification gate.

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm check:staleness && pnpm format:check`
- **Test Cases:** `bootstrap-host` creates `AGENTS.md`/`CLAUDE.md` + syncs skills in an empty host temp dir, preserves custom `AGENTS.md` content on re-run without duplicating blocks, and makes zero writes on `--dry-run`; strict validation passes with zero findings.

## Risks & Rollback

- Tightening skill instructions must never exceed the 120-line `SKILL.md` validator limit or break `compatibility:` path checks; verify immediately via `pnpm validate:strict`.

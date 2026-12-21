---
title: "Align ui-ux-agent, Frontend Rule, Guides & Synced Indexes"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/015-ui-ux-skill-and-design-template"
base_commit: "1e3208b"
status: done # planned | in-progress | done
created: "2026-12-21"
tags: [task, phase, docs, sync]
---

# Phase 03: Align `ui-ux-agent`, Frontend Rule, Guides & Synced Indexes

## Objective

- Update all coupled agent, rule, guide, and generated index files to reflect `ADR-0015` (hybrid external UI/UX source routing, mandatory `DESIGN.md` grill, and anti-generic UX rules) and pass full factory validation and test suites.

## Prerequisites

- Phase 02 (`02-design-template-and-ux-contracts.md`) completed.
- Active branch must match `feat/015-ui-ux-skill-and-design-template` before editing files.

## Scope & Files

- **In Scope:**
  - `agents/ui-ux-agent/AGENT.md` — replace 4 legacy reference links with `external-sources.md` and `design-grill-and-ux.md`, update description/tags/workflow (`moodboard-audit -> design-grill -> DESIGN.md -> component-craft -> anti-generic-review`).
  - `rules/typescript/ui/frontend.md` — align read-first contract & anti-patterns with `ADR-0015` (canonical external sources, card-soup & generic header/footer rejection, grilled `DESIGN.md`).
  - `docs/guide/workflow-guide.md` and `docs/guide/architecture-and-relationships.md` — update `/ui-ux` summary and add `ADR-0015` pointer.
  - Generated indexes synced via `node scripts/sync-indexes.ts` (`agents/README.md`, `skills/README.md`, `docs/adr/README.md`, `docs/tasks/README.md`, etc.).
- **Out of Scope:**
  - `scripts/` runtime behavior or host-bootstrap scripts (non-goal per `CONTEXT.md`).
- **Applicable Rules & Principles:** [`rules/typescript/ui/frontend.md`](../../../rules/typescript/ui/frontend.md), [`principles/single-responsibility.md`](../../../principles/single-responsibility.md), [`principles/kiss.md`](../../../principles/kiss.md).

## Tasks

- [x] 03.1 — Update `agents/ui-ux-agent/AGENT.md` frontmatter, workflows, and reference links.
- [x] 03.2 — Update `rules/typescript/ui/frontend.md` read-first contract and anti-generic layout/chrome anti-patterns.
- [x] 03.3 — Update `docs/guide/workflow-guide.md` and `docs/guide/architecture-and-relationships.md`.
- [x] 03.4 — Run `node scripts/sync-indexes.ts`, `pnpm format`, and full verification (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`).

## Verification

- **Checks:** `node scripts/sync-indexes.ts && pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Zero stale references to deleted `skills/engineering/ui-ux/references/{apple-design,better-ui,emil-design-eng,ui-ux-pro-max}.md`; `sync-skills --dry-run` exports `ui-ux/SKILL.md`, `ui-ux/agents/openai.yaml`, `ui-ux/references/external-sources.md`, and `ui-ux/references/design-grill-and-ux.md`; all unit & schema/link/graph validators pass.

## Risks & Rollback

- Cross-reference or index drift caught mechanically by `pnpm validate:strict` and `node scripts/sync-indexes.ts`; rollback via `git checkout -- agents/ rules/ docs/guide/`.

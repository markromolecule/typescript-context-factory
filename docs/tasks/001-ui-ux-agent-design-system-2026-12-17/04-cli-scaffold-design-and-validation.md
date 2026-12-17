---
title: "CLI Scaffold Design Subcommand & End-to-End Validation"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "feat/001-ui-ux-agent-design-system"
base_commit: "03d2ac1"
status: done
created: "2026-12-17"
tags: [task, phase, cli, validation]
---

# Phase 04: CLI `scaffold design` Subcommand & End-to-End Validation

## Objective

- Add `ctx scaffold design <project-name>` to stamp repo-root `DESIGN.md` from `.templates/DESIGN.md` in zero tokens, rebuild `dist/`, and verify the entire factory end-to-end.

## Prerequisites

- Phases 01, 02, and 03 completed.
- Active branch must match `feat/001-ui-ux-agent-design-system` before editing files.
- Workspace dependencies installed (`pnpm install`) so `tsc`, `validate`, and `prettier` execute cleanly.

## Scope & Files

- **In Scope:**
  - `app/src/cli/commands/scaffold.command.ts` — Add `scaffoldDesign` handler and `design` subcommand (`ctx scaffold design <name>`), updating `summary`, `usage`, `details`, and error messages.
  - `dist/` — Rebuilt compiled CLI artifacts via `pnpm build`.
- **Out of Scope:**
  - Changes to `install.command.ts` or `asset-catalog.ts` (both already auto-discover `.skills/engineering/ui-ux/` and `.templates/DESIGN.md`).
- **Applicable Rules & Principles:** [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/open-closed.md`](../../../.principles/open-closed.md).

## Tasks

- [x] `T04-1` — Implement `scaffoldDesign(ctx, rawName, slug, date)` in `app/src/cli/commands/scaffold.command.ts` reading `.templates/DESIGN.md`, substituting `{{project_name}}`, `{{project_slug}}`, and `{{date}}` (or `YYYY-MM-DD`), and writing `<cwd>/DESIGN.md` via `writeNewFile` (never overwriting existing `DESIGN.md`).
- [x] `T04-2` — Update `scaffoldCommand` help metadata (`summary`, `usage`, `details`) and switch statement to support `design`.
- [x] `T04-3` — Run `pnpm build`, `pnpm typecheck`, `pnpm validate:strict`, `pnpm format:check`, `pnpm ctx list agents`, `pnpm ctx list skills`, `pnpm ctx list templates`, `pnpm ctx install --targets all --dry-run`, and a `/tmp` smoke test for `ctx scaffold design` (both fresh creation and overwrite-protection failure).

## Verification

- **Checks:** `pnpm typecheck && pnpm validate:strict && pnpm format:check && pnpm ctx install --targets all --dry-run`
- **Test Cases:**
  - Happy path: `ctx scaffold design "Acme App"` in a temp dir creates `DESIGN.md` with populated project name and ISO date.
  - Overwrite guard: running `ctx scaffold design "Acme App"` a second time exits non-zero with `File already exists: DESIGN.md`.
  - Portable install dry-run: lists `ui-ux/SKILL.md`, `ui-ux/agents/openai.yaml`, and all 4 `ui-ux/references/*.md` files.

## Risks & Rollback

- Ensure placeholder names in `scaffoldDesign` exactly match placeholders written in `.templates/DESIGN.md` (Phase 01). Revert cleanly via `git checkout -- app/src/cli/commands/scaffold.command.ts dist/`.

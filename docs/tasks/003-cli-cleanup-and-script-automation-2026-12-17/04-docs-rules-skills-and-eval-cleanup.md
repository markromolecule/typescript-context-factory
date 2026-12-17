---
title: "Clean Up Docs, Rules, Skills, Agents & Evals + Full Verification"
type: phase
parent: "./TASK.md"
phase: "04"
task_branch: "refactor/003-cli-cleanup-and-script-automation"
base_commit: "3697c64"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, docs, verification]
---

# Phase 04: Clean Up Docs, Rules, Skills, Agents & Evals + Full Verification

## Objective

- Remove all stale references to `app/`, `dist/`, `ctx`, `tcf`, and `pnpm build` across documentation, rules, skills, agents, and evals, and run a complete end-to-end verification pass.

## Prerequisites

- Phases 01–03 completed.
- Active branch must match `refactor/003-cli-cleanup-and-script-automation` before editing files.

## Scope & Files

- **In Scope:**
  - `README.md` — update validation/formatting section and `app/src/` pointer to `scripts/` (`pnpm typecheck`, `pnpm validate`, `pnpm validate:strict`, `pnpm check:staleness`, `pnpm sync-skills`, `pnpm format:check`; remove `pnpm build`).
  - `scripts/README.md` — document the actual `scripts/` layout (`validate.ts`, `sync-skills.ts`, `check-staleness.ts`, `lib/`) and usage commands.
  - `docs/README.md` — update `HOME.md` description to remove `ctx` CLI reference.
  - `docs/guide/HOME.md` — rewrite setup, skill sync, submodule update, and troubleshooting sections for zero-build `node .context-factory/scripts/sync-skills.ts` / `pnpm sync-skills` (remove `pnpm build`, `ctx link`, `ctx scaffold`, `ctx list`, `ctx show`, `ctx doctor`).
  - `docs/context/CONTEXT-MAP.md` — update `Key Codebase Pointers` rows from `app/src/validators/` and `app/src/cli/commands/scaffold.command.ts` to `scripts/lib/validators/` and `scripts/sync-skills.ts` (keep ≤ 60 lines).
  - `.rules/typescript/ui/frontend.md` — remove `or ctx scaffold design <project>` fallback text (keep `ui-ux` skill / `.templates/DESIGN.md` instruction).
  - `.skills/engineering/ui-ux/SKILL.md` — remove `(or run ctx scaffold design <project>)` while staying ≤ 120 lines.
  - `.agents/ui-ux-agent/prompts/system-prompt.md` — remove `(or ctx scaffold design <project>)`.
  - `.evals/context-to-plan/eval.json` — update `staticChecks` to `["pnpm typecheck", "pnpm format:check", "pnpm validate:strict"]`.
  - `.prettierignore` & `.gitignore` — review and keep clean (remove obsolete `dist` notes only if appropriate; keep `dist/` ignored defensively if harmless).
- **Out of Scope:**
  - Rewriting historical completed task/context/ADR records (`docs/tasks/001-*`, `002-*`, `docs/context/ui-ux-*`, `grill-context-*`, `ADR-0001`, `ADR-0002`) — preserve historical records intact.
- **Applicable Rules & Principles:** [`.principles/kiss.md`](../../../.principles/kiss.md), [`schemas/index.schema.json`](../../../schemas/index.schema.json), [`schemas/skill.schema.json`](../../../schemas/skill.schema.json), [`schemas/eval.schema.json`](../../../schemas/eval.schema.json).

## Tasks

- [x] `04.1` — Update `README.md`, `scripts/README.md`, `docs/README.md`, `docs/guide/HOME.md`, and `docs/context/CONTEXT-MAP.md` (preserving ≤ 60-line budget) to reflect zero-build `scripts/` and daily CI automation.
- [x] `04.2` — Remove stale `ctx scaffold design` references from `.rules/typescript/ui/frontend.md`, `.skills/engineering/ui-ux/SKILL.md` (verify ≤ 120 lines), and `.agents/ui-ux-agent/prompts/system-prompt.md`.
- [x] `04.3` — Update `.evals/context-to-plan/eval.json` `staticChecks` to include `pnpm validate:strict`.
- [x] `04.4` — Run full verification suite (`pnpm format`, `pnpm format:check`, `pnpm typecheck`, `pnpm validate:strict`, `pnpm check:staleness`, `pnpm sync-skills -- --targets all --dry-run`) and run a repository grep confirming zero stale references to `app/src`, `ctx `, `tcf`, or `pnpm build` outside historical task/context/ADR archives.

## Verification

- **Checks:** `pnpm typecheck && pnpm format:check && pnpm validate:strict && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run && wc -l docs/context/CONTEXT-MAP.md .skills/engineering/ui-ux/SKILL.md`
- **Test Cases:** Confirm grep across active files (`README.md`, `docs/guide/`, `docs/README.md`, `.rules/`, `.skills/`, `.agents/`, `.evals/`, `.github/`, `scripts/`, `package.json`, `tsconfig.json`) returns zero matches for `app/src`, `ctx `, `\btcf\b`, or `pnpm build`.

## Risks & Rollback

- Keep `docs/context/CONTEXT-MAP.md` ≤ 60 lines and `.skills/engineering/ui-ux/SKILL.md` ≤ 120 lines so all integrity checks continue to pass. Rollback via `git checkout -- README.md scripts/README.md docs/README.md docs/guide/HOME.md docs/context/CONTEXT-MAP.md .rules/ .skills/ .agents/ .evals/`.

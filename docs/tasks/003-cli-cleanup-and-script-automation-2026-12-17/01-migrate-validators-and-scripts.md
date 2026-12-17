---
title: "Migrate Validators & Build Zero-Build Native-TS Scripts"
type: phase
parent: "./TASK.md"
phase: "01"
task_branch: "refactor/003-cli-cleanup-and-script-automation"
base_commit: "3697c64"
status: done # planned | in-progress | done
created: "2026-12-17"
tags: [task, phase, scripts, typescript]
---

# Phase 01: Migrate Validators & Build Zero-Build Native-TS Scripts

## Objective

- Move the repository validation engine and portable skill-sync logic out of `app/src/` into `scripts/` as erasable, zero-build TypeScript run directly by Node, add `scripts/check-staleness.ts`, and wire `package.json` & `tsconfig.json`.

## Prerequisites

- None (first phase).
- Active branch must match `refactor/003-cli-cleanup-and-script-automation` before editing files.

## Scope & Files

- **In Scope:**
  - `scripts/lib/parsers/frontmatter.ts` — migrated YAML frontmatter parser (`.ts` imports).
  - `scripts/lib/types/{agent,eval,index-doc,principle,rule,skill,validation,index}.ts` — migrated frontmatter & validation interfaces.
  - `scripts/lib/utils/{fs,markdown-links,records,paths}.ts` — migrated FS, link-rewriting, record helpers, plus `resolveFactoryRoot()` resolving relative to `scripts/`.
  - `scripts/lib/loaders/{document-discovery,context-loader}.ts` — migrated repo document discovery & validation orchestrator (exclude `asset-catalog.ts` unless needed).
  - `scripts/lib/validators/{schema-validator,skill-integrity,agent-integrity,cross-references}.ts` — migrated Ajv Draft 2020-12 & integrity/cross-ref validators.
  - `scripts/lib/targets.ts` — migrated AI client target directory definitions (`codex`, `claude`, `cursor`, `antigravity`, `gemini`) for skill syncing.
  - `scripts/validate.ts` — direct CLI script (`node scripts/validate.ts [--strict] [--json]`).
  - `scripts/sync-skills.ts` — direct skill sync script (`node scripts/sync-skills.ts [--global] [--targets <list>] [--dry-run]`).
  - `scripts/check-staleness.ts` — new staleness checker flagging expired `reviewAfter` dates in `.principles/*.md` and `docs/context/*/CONTEXT.md` files stuck in `draft` or `grilling` for > 14 days (`--max-draft-days` configurable).
  - `tsconfig.json` — switch to `noEmit: true`, `allowImportingTsExtensions: true`, `erasableSyntaxOnly: true`, `include: ["scripts/**/*.ts"]` (drop `rootDir`/`outDir`/`declaration`).
  - `package.json` — update `engines.node` to `>=22.18.0`; remove `exports`, `bin`, `build`, `ctx`; update scripts to `typecheck`, `validate`, `validate:strict`, `check:staleness`, `sync-skills`, `format`, `format:check`, `format:ts` (`scripts/**/*.ts`), `format:md`, `format:json`.
- **Out of Scope:**
  - Deleting `app/` and `dist/` or populating `.principles/*.md` `sources` (Phase 02).
  - Updating `.github/workflows/*` (Phase 03) or Markdown docs/rules/skills/evals (Phase 04).
- **Applicable Rules & Principles:** [`.rules/typescript/common/type-safety.md`](../../../.rules/typescript/common/type-safety.md), [`.rules/typescript/common/module-and-imports.md`](../../../.rules/typescript/common/module-and-imports.md), [`.rules/typescript/common/error-handling.md`](../../../.rules/typescript/common/error-handling.md), [`.rules/typescript/common/pragmatic-design.md`](../../../.rules/typescript/common/pragmatic-design.md), [`.principles/kiss.md`](../../../.principles/kiss.md), [`.principles/single-responsibility.md`](../../../.principles/single-responsibility.md).

## Tasks

- [x] `01.1` — Copy and adapt `parsers/`, `types/`, `utils/`, `loaders/` (`document-discovery.ts`, `context-loader.ts`), `validators/`, and `targets.ts` into `scripts/lib/` using erasable TypeScript and explicit `.ts` relative imports (`import type` for types).
- [x] `01.2` — Implement `scripts/validate.ts` (replacing `validate.command.ts` + `cli/validate.ts`, supporting `--strict` and `--json`).
- [x] `01.3` — Implement `scripts/sync-skills.ts` (adapting `install.command.ts` with `resolveFactoryRoot()` pointing to repo root from `scripts/`).
- [x] `01.4` — Implement `scripts/check-staleness.ts` to inspect `.principles/*.md` (`reviewAfter < today`) and `docs/context/*/CONTEXT.md` (`status` in `draft|grilling` with `date` older than 14 days), exiting `1` on findings with clear file-level output.
- [x] `01.5` — Update `tsconfig.json` (`noEmit: true`, `allowImportingTsExtensions: true`, `erasableSyntaxOnly: true`, `scripts/**/*.ts`) and `package.json` (`engines.node`, remove `exports`/`bin`/`build`/`ctx`, wire new `scripts`).

## Verification

- **Checks:** `pnpm typecheck && pnpm validate && pnpm check:staleness && pnpm sync-skills -- --targets all --dry-run`
- **Test Cases:** Confirm `node scripts/validate.ts --json` outputs valid JSON; confirm `pnpm sync-skills -- --targets codex,claude --dry-run` lists all canonical skills without modifying disk; confirm `pnpm check:staleness` exits `0` on current healthy dates and exits `1` when simulated with an expired date/threshold (e.g., `--max-draft-days 0` against a draft fixture or `--as-of 2028-01-01`).

## Risks & Rollback

- TypeScript constructs like `enum`, parameter properties, or missing `import type` fail under Node type stripping (`erasableSyntaxOnly: true` catches these at `pnpm typecheck`). Rollback via `git checkout -- tsconfig.json package.json && rm -rf scripts/lib scripts/*.ts`.

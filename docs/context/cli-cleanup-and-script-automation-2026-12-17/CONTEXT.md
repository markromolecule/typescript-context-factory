---
feature: cli-cleanup-and-script-automation
date: 2026-12-17
status: ready
grill_status: completed
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: CLI (`app/`) Cleanup & Script-Based CI/Cron Automation

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Maintaining `app/` as a packaged TypeScript library + 6-command CLI (`ctx`/`tcf`) with a `tsc` → `dist/` build step creates unnecessary friction and doc drift (`app/README.md`) when the repo's real needs are automated maintenance checks and lean skill syncing.
- **User Value:** A clean, zero-build, well-documented context repository where validation, staleness detection, and skill syncing live in native-TS `scripts/` and run automatically on every push/PR and daily via GitHub Actions.
- **Success Criteria:**
  - `app/`, `dist/`, `package.json` `exports`/`bin` (`ctx`, `tcf`), and `scaffold`/`list`/`show`/`doctor` commands are removed with zero stale references across docs, rules, skills, agents, workflows, and evals.
  - Validation engine + new staleness checker (`reviewAfter` in `.principles/*.md` + `docs/context/` stuck > 14 days in `draft`/`grilling`) and lean `scripts/sync-skills.ts` run directly via Node native TS (`node scripts/*.ts`, zero `dist/` build) and pass `pnpm typecheck` (`tsc --noEmit`).
  - Canonical `sources` are populated on all 8 `.principles/*.md` files so `pnpm validate:strict` passes 100% and gates both `ci.yml` and the new `daily-maintenance.yml` cron workflow.
  - `release.yml` packages `scripts/`, `schemas/`, context folders, `package.json`, and `README.md` without `build`/`dist`.

## 2. Actors, Ownership & Boundaries

| Actor / System      | Permissions / Authority                                            | Boundary Touched                                      |
| ------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| Repo Maintainer     | Authors principles, rules, agents, skills, templates, schemas      | `.principles/`, `.rules/`, `.agents/`, `.skills/`, CI |
| Downstream Consumer | Syncs flat skills with rewritten links into target TypeScript apps | `scripts/sync-skills.ts`, `docs/guide/HOME.md`        |
| GitHub Actions (CI) | Blocks PRs/pushes on format, typecheck, or strict validation fail  | `.github/workflows/ci.yml`, `release.yml`             |
| Daily Cron Action   | Runs daily strict validation + staleness check; fails to notify    | `.github/workflows/daily-maintenance.yml`, `scripts/` |

## 3. Scope & Non-Goals

- **In Scope:**
  - Delete `app/`, `dist/`, `package.json` `exports`/`bin` (`ctx`, `tcf`), `build` script, and interactive CLI commands (`scaffold`, `list`, `show`, `doctor`).
  - Migrate validation & integrity engine (`parsers`, `types`, `utils`, `loaders`, `validators`) into `scripts/` using erasable TypeScript (`noEmit: true`, `.ts` relative imports) executable directly by Node ≥ 22.18 / 24 (`node scripts/validate.ts`).
  - Add `scripts/sync-skills.ts` (flat-export + portable Markdown link rewriting from `install.command.ts` + `targets.ts`, exposed via `pnpm sync-skills`).
  - Add `scripts/check-staleness.ts` (fails if any `.principles/*.md` `reviewAfter` date is past due or any `docs/context/*/CONTEXT.md` remains `draft`/`grilling` > 14 days).
  - Populate canonical `sources` in all 8 `.principles/*.md` files; switch `ci.yml` and `release.yml` to `pnpm validate:strict`.
  - Add `.github/workflows/daily-maintenance.yml` (daily `schedule` + `workflow_dispatch`) running `format:check`, `typecheck`, `validate:strict`, and `check-staleness`.
  - Update `release.yml` to drop `pnpm build`/`dist` and package `scripts/` alongside context folders.
  - Reconcile all stale references to `app/`, `dist/`, `ctx`, and `tcf` across `README.md`, `scripts/README.md`, `docs/guide/HOME.md`, `docs/README.md`, `docs/context/CONTEXT-MAP.md`, `.rules/typescript/ui/frontend.md`, `.skills/engineering/ui-ux/SKILL.md`, `.agents/ui-ux-agent/prompts/system-prompt.md`, `.evals/context-to-plan/eval.json`, and `tsconfig.json`.
- **Non-Goals (Explicitly Excluded):**
  - Publishing an npm library or global CLI binary (`ctx` / `tcf`) — replaced by direct `scripts/` execution.
  - Retaining `scaffold`, `list`, `show`, or `doctor` — AI agents read `.templates/`, `.rules/`, and `.skills/` directly.
  - Auto-creating GitHub Issues on cron failures — standard GitHub Actions failure notifications suffice.
  - Flattening `.skills/` categories inside this repo — keep grouped categories and export flat via `scripts/sync-skills.ts`.

## 4. Key Scenarios & Recovery

| Scenario               | Trigger                                  | Expected Outcome                                                      | Failure / Recovery                                                |
| ---------------------- | ---------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Push / PR CI check     | Maintainer pushes or opens PR            | `ci.yml` runs `format:check`, `typecheck`, and `pnpm validate:strict` | Non-zero exit blocks merge with exact `filePath` findings         |
| Daily maintenance cron | `daily-maintenance.yml` fires daily      | Runs format, typecheck, strict validation, and staleness check        | Workflow fails and notifies maintainer via GitHub notifications   |
| Downstream skill sync  | User mounts submodule & runs sync script | `node .context-factory/scripts/sync-skills.ts` writes flat skills     | Supports `--dry-run` preview; never mutates source `.skills/`     |
| Tag release            | Maintainer pushes `v*` tag               | `release.yml` verifies strict checks and packages `scripts/` + docs   | Tag/version mismatch or strict check failure aborts before upload |

## 5. Evidence Inventory (Links Only)

| Source (`path:line`)                                       | State      | Fact & Consequence                                                                                     |
| ---------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| `package.json:11-32`                                       | `verified` | Exposes `exports` (`dist/`), `bin` (`ctx`, `tcf`), and `build`/`validate` scripts tied to `app/src/`.  |
| `app/src/cli/commands/registry.ts:10-17`                   | `verified` | Registers 6 CLI commands; only validation & `install` (renamed `sync-skills`) survive migration.       |
| `app/src/cli/commands/install.command.ts:40-131`           | `verified` | Flat-exports `.skills/` and rewrites relative Markdown links; becomes `scripts/sync-skills.ts`.        |
| `app/src/loaders/context-loader.ts:1-233`                  | `verified` | Runs Ajv schemas, `skill-integrity`, `agent-integrity`, and bidirectional `cross-references`.          |
| `app/README.md:13-30`                                      | `verified` | Out of sync with `app/src/` layout — confirms CLI/library maintenance friction.                        |
| `.principles/*.md:11` (`pnpm validate:strict`)             | `verified` | 49/57 docs pass strict; only 8 `.principles/*.md` fail on empty `sources: []`; all have `reviewAfter`. |
| `.github/workflows/ci.yml:36-78`, `release.yml:65-83`      | `verified` | `ci.yml` runs `build` + non-strict `validate`; `release.yml` tars `dist/`. Both need zero-build sync.  |
| `docs/guide/HOME.md:45-180`                                | `verified` | Documents submodule + `ctx` CLI commands; must be rewritten for `scripts/sync-skills.ts`.              |
| `.rules/typescript/ui/frontend.md:25`, `ui-ux/SKILL.md:38` | `verified` | Reference `ctx scaffold design <project>` (also `.agents/ui-ux-agent/prompts/system-prompt.md:18`).    |

## 6. Linked Decisions & Supporting Docs

- **ADRs:**
  - [`ADR-0003`](../../adr/ADR-0003-scripts-automation-and-cli-removal.md) — Remove `app/` CLI package; migrate validation, staleness & skill sync to zero-build native-TS `scripts/` + strict CI/daily cron (`accepted`).
- **Supporting Docs:** _None needed._

## 7. Open Unknowns & Blockers

| Question                                                          | Owner | Blocks `ready`? | Resolution |
| ----------------------------------------------------------------- | ----- | --------------- | ---------- |
| _None — all material unknowns resolved during `grill-with-docs`._ | —     | `no`            | —          |

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-17`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above (`ADR-0003`)
- [x] Resolved Q&A pruned; handed off to `plan` (`docs/tasks/003-cli-cleanup-and-script-automation-2026-12-17/TASK.md`)

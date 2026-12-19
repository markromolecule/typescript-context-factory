---
feature: ts-rule-routing-and-awareness
date: 2026-12-19
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Lightweight TypeScript Rule Routing & Agent Awareness

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** Root-anchored `appliesTo` globs (`src/...`, `prisma/...`, `tests/...`) in API, database, hooks, and project-structure rules miss Turborepo workspaces (`apps/web/`, `apps/api/`, `packages/db/`). Additionally, `resolve-context.ts` only accepts file paths (not pre-file layers) and prints bare file paths, lowering agent rule awareness before coding.
- **User Value:** Agents deterministically resolve and see applicable frontend, backend, hooks, and database TypeScript rules before writing code in both single-app and Turborepo repositories—with zero added dependencies, scripts, or config complexity.
- **Success Criteria:**
  - All `.rules/typescript/` `appliesTo` globs are prefix-agnostic (`**/`) and match both single-app (`src/...`) and Turborepo (`apps/*/src/...`, `packages/*/src/...`, `**/prisma/...`) paths.
  - `project-structure.md` and `module-architecture.md` concisely state per-app/package `src/` root and workspace boundary practices inline (zero new rule files).
  - `scripts/resolve-context.ts` supports `--layers <csv>` (domain shortcuts + frontmatter `layers`, fail-fast on unknown names) and defaults compact text output to `- <path> — <description>` while keeping JSON `rules: string[]` backward-compatible.
  - `AGENTS.md`, `docs/guide/submodule-setup.md`, `.skills/productivity/{plan,execute}/SKILL.md`, and `scripts/README.md` instruct agents to resolve and read matched TS rules before planning/coding.
  - `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` all pass.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                                                  | Boundary Touched                                         |
| -------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------- |
| User / Host Dev      | Prompts frontend/backend features in single-app or Turborepo host repo   | Host `AGENTS.md`, `/context`, `/plan`, `/execute`        |
| AI Agent             | Resolves and reads matched `.rules/typescript/` before writing TS code   | `AGENTS.md`, `.skills/`, `docs/guide/submodule-setup.md` |
| `resolve-context.ts` | Deterministically resolves rules, descriptions, principles & specialists | `scripts/resolve-context.ts`, `scripts/lib/routing/`     |

## 3. Scope & Non-Goals

- **In Scope:**
  - Normalize root-anchored `appliesTo` globs to `**/` across `.rules/typescript/{api,database,hooks}/*.md` and `.rules/typescript/common/project-structure.md`.
  - Add a concise 3–4 bullet workspace/Turborepo boundary note inline in `.rules/typescript/common/project-structure.md` and `.rules/typescript/api/module-architecture.md` (`src/` applies per app/package root; shared contracts live in `packages/*`; `apps/*` never import other `apps/*`; cross-package imports use public entrypoints).
  - Extend `scripts/lib/routing/context-resolver.ts` and `scripts/resolve-context.ts`:
    - Add `--layers <csv>` accepting both `.rules/typescript/` domain names (`api`, `common`, `database`, `hooks`, `ui`) and frontmatter `layers` (`controllers`, `services`, `data`, `database`, `hooks`, `state`, `ui`, `components`, `common`, etc.), auto-including `alwaysApply: true` TS rules unless `--no-always` is passed, triggering lazy specialists (`ui-ux-agent`, `db-agent`), and failing fast on unknown layer tokens with the valid list.
    - Default compact plain-text output to `- <path> — <description>` (using existing rule frontmatter `description`); preserve `rules: string[]` in JSON and expose `ruleDescriptions` alongside it.
    - Add unit tests in `scripts/tests/context-resolver.test.ts` covering Turborepo paths, `--layers`, unknown-layer error handling, combined `--files` + `--layers`, and compact description formatting.
  - Update `AGENTS.md`, `docs/guide/submodule-setup.md`, `.skills/productivity/{plan,execute}/SKILL.md`, and `scripts/README.md` with pre-code resolve-and-read guidance (respecting 120-line `SKILL.md` cap).
- **Non-Goals (Explicitly Excluded):**
  - No new rule files (e.g., no `monorepo-boundaries.md`), no new runtime dependencies, no new scripts (`init-host.ts`, `sync-rules.ts`), and no `.context-factory.json` config layer.
  - No bundled ESLint/Biome/`tsconfig` preset packages inside this repo.
  - No client-specific runtime hook machinery or JSON schema breaking changes.

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                | Expected Outcome                                                                     | Failure / Recovery                                               |
| ------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| Turborepo File Routing   | `resolve-context.ts --files apps/api/src/modules/...`  | Matches API/DB/hook/UI rules identically to single-repo `src/...` paths              | Unit tests verify both single-app & `apps/*`/`packages/*` paths  |
| Pre-File Layer Lookup    | `resolve-context.ts --layers ui,api,database`          | Returns matching rules with 1-line descriptions, `alwaysApply` TS rules, specialists | Unknown layer exits non-zero listing valid domain & layer tokens |
| Combined Files + Layers  | `resolve-context.ts --files ... --layers ...`          | Unions matched rules, principles, and specialists without duplicates                 | Deterministic sorted deduplication                               |
| Agent Pre-Code Awareness | Agent plans/executes a full-stack component + API task | Runs `resolve-context.ts`, sees `path — description`, reads matched rules first      | `/review` re-runs `resolve-context.ts --diff <base>` as backstop |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                             | State      | Fact & Consequence                                                                             |
| ------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------- |
| `.rules/typescript/ui/*.md:5`                           | `verified` | Already uses `**/src/...` and `**/app/...` globs (monorepo-safe).                              |
| `.rules/typescript/{api,database,hooks}/*.md:5`         | `verified` | Root-anchored `src/...`, `pages/...`, `prisma/...`, `tests/...` miss Turborepo paths.          |
| `.rules/typescript/common/project-structure.md:5`       | `verified` | Anchored to `src/**/*.ts{,x}`, `app/**/*.ts{,x}` (misses `apps/web/src/...`).                  |
| `scripts/lib/routing/context-resolver.ts:36-41,139-248` | `verified` | Loads `appliesTo`, `principles`, `alwaysApply`; ignores existing `layers` & `description`.     |
| `scripts/resolve-context.ts:11-108`                     | `verified` | CLI supports `--files`, `--diff`, `--no-always`, `--json`; lacks `--layers` and descriptions.  |
| `docs/guide/submodule-setup.md:99-115`                  | `verified` | Host `AGENTS.md` snippet mentions `--files`/`--diff` only; lacks pre-code read-first guidance. |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** None required (no hard-to-reverse architectural fork; backward-compatible extension of existing routing & globs).

## 7. Open Unknowns & Blockers

_None — all grilling branches resolved._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-19`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

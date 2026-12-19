---
feature: context-reuse-turborepo-and-test-rigor
date: 2026-12-20
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: Context/Branch Reuse, Turborepo `@packages` Standard & Anti-Sugarcoating Test Rigor

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** (1) Re-running `/context` → `/plan` during mid-feature revisions creates duplicate context folders and extra branches instead of amending the active feature branch. (2) Turborepo monorepo shared-package practices (`packages/*` consumed by `apps/*`) are only a brief inline bullet rather than a first-class TypeScript standard. (3) AI-authored tests during `/test` can pass by mirroring implementation details ("sugarcoated" tests) instead of verifying real system behavior and failing when invariants break.
- **User Value:** Engineers iterate on plans on a single feature branch, follow scalable Turborepo shared-package standards out of the box, and get genuinely defect-catching test suites.
- **Success Criteria:**
  - `/context` defaults to Amend Mode on unmerged active `<type>/<NNN>-<slug>` branches (updating `CONTEXT.md` in place), and `/plan` reuses the existing `task_branch`, `target_branch`, `base_commit`, and `<task#>` folder (locking `done` phases) while warning instead of nesting branches off merged/feature branches.
  - Lazy-loaded `.rules/typescript/common/monorepo-turborepo.md` (`alwaysApply: false`, `layers: ["monorepo", "common", "build"]`) defines scalable `@<scope>/*` (`packages/*`) shared-code standards and routes deterministically via `resolve-context.ts` without loading on single-app repos.
  - `/test` (`SKILL.md` + `adversarial-testing.md`) enforces spec-first derivation, banned sugarcoating patterns, targeted failure-sensitivity probes (TDD red→green or temporary mutation probe), and an Invariant & Probe Matrix; `/review` (`review-checklist.md`) adds a Test Integrity Check.
  - `ADR-0009` accepted and linked; `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass with all `SKILL.md` ≤ 120 lines.

## 2. Actors, Ownership & Boundaries

| Actor / System | Permissions / Authority                                                | Boundary Touched                                                             |
| -------------- | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| User / Dev     | Initiates or amends features, approves context/ADRs/plans              | `/context`, `/grill-with-docs`, `/plan`, host monorepo                       |
| AI Agent       | Detects active branch vs new feature; enforces rules & adversarial QA  | `.skills/productivity/{context,plan}/`, `.skills/engineering/{test,review}/` |
| Rule Router    | Resolves TypeScript & Turborepo rules deterministically for host repos | `.rules/typescript/`, `scripts/lib/routing/context-resolver.ts`              |

## 3. Scope & Non-Goals

- **In Scope:**
  - **Combined delivery:** Deliver all three factory upgrades in one task/PR branched from fresh `origin/main`.
  - **New vs. Amend Mode (`/context` + `/plan`):**
    - `/context` inspects `HEAD` and `CONTEXT-MAP.md`: when on an unmerged `<type>/<NNN>-<slug>` branch matching an active feature, default to **Amend Mode** (update existing `CONTEXT.md` in place and announce `Amending active context on <branch>`, allowing the user to override with "new feature").
    - `/plan` reuses the existing `task_branch`, `target_branch`, `base_commit`, and `<task#>` folder on re-plan—preserving `done` phases as locked history and revising/appending remaining phases. If `HEAD` is on an already-merged branch or the user wants a new feature while on a feature branch, stop and warn instead of nesting a branch.
  - **First-class Turborepo `@packages` standard:**
    - Add lazy-loaded `.rules/typescript/common/monorepo-turborepo.md` (`alwaysApply: false`, `layers: ["monorepo", "common", "build"]`, `appliesTo: ["turbo.json", "pnpm-workspace.yaml", "**/packages/**/*", "**/apps/*/package.json"]`) with bidirectional `.principles/` & `README.md` links, plus brief cross-links in `project-structure.md` and `module-architecture.md`.
    - Standardize `workspace:*` + host-scoped `@<scope>/*` packages (`packages/*`) across 3 tiers (runtime-agnostic `packages/shared`/`contracts`, environment-scoped `packages/ui`/`db`/`auth`/`api-client`, tooling `packages/config`), strict one-way DAG (`apps/*` → `packages/*`, zero `apps/*` ↔ `apps/*`, zero server/DB → UI leaks), explicit `package.json` `"exports"`, YAGNI promotion rules, and `turbo.json` pipeline/cache hygiene (`^build`, `outputs`, `env`, `--filter`).
  - Record 1 concise `ADR-0009` capturing the dedicated Turborepo rule + Amend Mode + failure-sensitivity testing contract.
  - **Anti-sugarcoating `/test` & `/review` enforcement:**
    - Require spec-first test derivation from `CONTEXT.md`, accepted ADRs, and public contracts before inspecting internal implementation details.
    - Require failure-sensitivity verification on the 1–2 highest-risk invariants per touched contract (via TDD red→green or a temporary targeted mutation probe that confirms failure and is immediately reverted).
    - Codify **Banned Sugarcoating Patterns** in `.skills/engineering/test/references/adversarial-testing.md` (mock-echo assertions, copy-paste expected-value math, boundary-bypassing internal mocks, weak `toBeDefined()`/`toBeTruthy()`/`status < 500` assertions, happy-path-only suites) and require a compact **Invariant & Probe Matrix** output in `/test`.
    - Add a **Test Integrity Check** to `.skills/engineering/review/references/review-checklist.md` so `/review` rejects tautological/over-mocked tests before `/ship`.
- **Non-Goals (Explicitly Excluded):**
  - No external mutation-testing dependency (e.g., Stryker) bundled into the repository.
  - No runtime Git hook or CI platform lock-in.
  - No Turborepo starter scaffold/project generator inside this factory (rules, skills, routing, and validation tests only).

## 4. Key Scenarios & Recovery

| Scenario                 | Trigger                                                  | Expected Outcome                                                            | Failure / Recovery                                               |
| ------------------------ | -------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Amend Active Feature     | User runs `/context` while on active `<type>/<NNN>-slug` | Updates existing `CONTEXT.md` & re-plans on same `task_branch`              | If branch already merged or user wants new feature, prompt first |
| Turborepo Shared Package | Host repo has `turbo.json` + `apps/*` + `packages/*`     | `resolve-context.ts` loads monorepo `@packages` rules & DAG boundaries      | Flags cross-app imports, deep internal imports, DB→UI leaks      |
| Anti-Sugarcoating Test   | `/test` runs after implementation                        | Derives tests from spec/contracts & verifies tests fail on broken invariant | Rewrites tautological/mock-echo tests; escalates spec gaps       |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                 | State      | Fact & Consequence                                                                                        |
| ----------------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------- |
| `.skills/productivity/context/SKILL.md:37-41`               | `verified` | Always scaffolds new `<feature>-<date>/CONTEXT.md`; no active-branch Amend Mode check.                    |
| `.skills/productivity/plan/SKILL.md:18-43`                  | `verified` | Always increments `<task#>` and runs `git checkout -b`; lacks re-plan/branch-reuse mode.                  |
| `.skills/productivity/plan/references/branching.md:15-29`   | `verified` | Captures current `HEAD` as `target_branch` and branches out—nests branches on re-plan.                    |
| `.rules/typescript/common/project-structure.md:84`          | `verified` | Turborepo guidance is only 1 bullet; no dedicated shared `@packages` standard or `turbo.json`.            |
| `scripts/lib/routing/context-resolver.ts:19-32,167-263`     | `verified` | No dedicated `monorepo` layer or `turbo.json` / `pnpm-workspace.yaml` rule trigger.                       |
| `.skills/engineering/test/SKILL.md:20-52`                   | `verified` | States failure-seeking prose, but lacks spec-first, mutation probe, and banned-pattern gates.             |
| `.skills/engineering/review/references/review-checklist.md` | `verified` | Lacks explicit Test Integrity check for tautological/mock-echo tests.                                     |
| `git status` / `origin/main` (`0333226`)                    | `verified` | Local `HEAD` is `feat/010` (already merged to `origin/main`); new task branch must base on `origin/main`. |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0009`](../../adr/ADR-0009-branch-reuse-turborepo-packages-and-test-rigor.md) — Active-branch Amend Mode, lazy-loaded Turborepo `@packages` rule, and failure-sensitivity `/test` + `/review` gates (`accepted`).

## 7. Open Unknowns & Blockers

_None — all grilling branches and ADRs resolved._

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-20`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

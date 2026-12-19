---
id: ADR-0009
title: Active-Branch Context Reuse, Dedicated Turborepo Shared-Package Rule & Failure-Sensitivity Test Rigor
date: 2026-12-20
status: accepted # proposed | accepted | superseded | deprecated
owner: architect-agent
featureContext: ../context/context-reuse-turborepo-and-test-rigor-2026-12-20/CONTEXT.md
---

# ADR-0009: Active-Branch Context Reuse, Dedicated Turborepo Shared-Package Rule & Failure-Sensitivity Test Rigor

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** Three workflow and quality gaps surfaced in real TypeScript delivery: (1) re-running `/context` → `/plan` during mid-feature revisions creates duplicate context folders and extra task branches instead of amending the active feature branch; (2) Turborepo `@packages` shared-code standards (`packages/*` consumed by `apps/*`) are only 1-line inline notes from Task `010`, leaving workspace topology, dependency DAGs, `exports`, and `turbo.json` cache hygiene unspecified; (3) prose-only failure-seeking guidance in `/test` still allows AI agents to write implementation-mirroring ("sugarcoated") tests that pass without proving they can catch broken invariants.
- **Constraints:** Preserve zero-build native TypeScript (`scripts/`), `SKILL.md` ≤ 120 lines, `CONTEXT.md` ≤ 120 lines, `CONTEXT-MAP.md` ≤ 60 lines, zero added runtime/dev dependencies (no Stryker/hooks), zero token overhead for single-app repos, and full `pnpm validate:strict` graph integrity (bidirectional rule ↔ principle links, 100% agent rule coverage, README indexes).
- **Success Condition:** Mid-feature `/context` → `/plan` revisions stay cleanly on the active branch; Turborepo repos auto-load a dedicated shared-package rule via `resolve-context.ts` without bloating single-app repos; `/test` + `/review` structurally prevent and reject tautological tests.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                    | How It Works                                                                                                                                                                                                                           | Pros                                                                                                   | Cons / Risks                                                                   | Best When                                                            |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| **A. Inline Prose Tweaks Only**                                           | Add brief notes to existing `context`/`plan`/`test` skills and keep Turborepo rules inline in `project-structure.md`                                                                                                                   | Minimal file diff; zero new rule files                                                                 | Weak discoverability for Turborepo `packages/*`; prose-only test rules drift   | Small teams relying on manual human review rather than AI guardrails |
| **B. Heavy External Tooling (Stryker + Turborepo Templates + Git Hooks)** | Bundle mutation-testing runner (`stryker`), monorepo scaffold templates, and local Git branch-enforcement hooks                                                                                                                        | Automated mutation score & hard git-hook enforcement                                                   | Violates zero-dep/lightweight factory design; slow CI; breaks host flexibility | Opinionated single-stack starter kits rather than a portable factory |
| **C. Mode-Aware Skills + Lazy Turborepo Rule + Failure-Sensitivity Gate** | Add New vs. Amend Mode to `/context` & `/plan`; add lazy-loaded `.rules/typescript/common/monorepo-turborepo.md` (`layers: [monorepo, common, build]`); enforce spec-first + mutation/red-green probe + `/review` Test Integrity Audit | Zero new deps; zero token cost on single-app repos; structural anti-sugarcoating & single-branch edits | Adds 1 new rule file (+ agent/principle/README links) and 1 concise test step  | Portable TypeScript context factory across single-app & Turborepo    |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option C — Mode-Aware Skills + Lazy Turborepo Rule + Failure-Sensitivity Gate**.
- **Why:** Option A repeats the exact prose-only drift that caused duplicate branches and sugarcoated tests, and leaves Turborepo `packages/*` under-specified. Option B breaks the factory's zero-dependency, host-agnostic philosophy ([`ADR-0003`](./ADR-0003-scripts-automation-and-cli-removal.md), [`ADR-0008`](./ADR-0008-deterministic-context-routing-and-graph-contracts.md)). Option C stays zero-dependency and token-lean: `monorepo-turborepo.md` uses `alwaysApply: false` so it loads only on Turborepo/workspace paths or `--layers monorepo`; Amend Mode reuses existing `CONTEXT.md`, `TASK.md`, and `task_branch` while locking `done` phases; and `/test` pairs spec-first test design with targeted mutation/TDD red→green probes plus a `/review` Test Integrity backstop.
- **Governing Principles / Rules:** [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.principles/dependency-inversion.md`](../../.principles/dependency-inversion.md), [`.principles/law-of-demeter-tell-dont-ask.md`](../../.principles/law-of-demeter-tell-dont-ask.md), [`.principles/liskov-substitution.md`](../../.principles/liskov-substitution.md), [`.principles/kiss.md`](../../.principles/kiss.md).

## 4. Consequences & Migration Impact

- **Positive:** Single-branch feature revisions without branch proliferation; scalable, enforceable `@<scope>/*` shared-package architecture for Turborepo repos; materially higher signal-to-noise tests that prove failure sensitivity.
- **Tradeoffs / Follow-ups:** Add `.rules/typescript/common/monorepo-turborepo.md` and wire it into `architect-agent/AGENT.md`, governing `.principles/*.md` bodies, `.rules/typescript/common/README.md`, and `scripts/tests/context-resolver.test.ts`; update `context`, `plan` (`branching.md`, `handoff.md`), `test` (`adversarial-testing.md`), and `review` (`review-checklist.md`) skills within the 120-line `SKILL.md` cap.

## 5. Verification Criteria

- `node scripts/resolve-context.ts --files turbo.json,packages/shared/src/order.schema.ts` and `--layers monorepo` return `.rules/typescript/common/monorepo-turborepo.md`; single-app `src/index.ts` does **not** load it.
- `scripts/tests/context-resolver.test.ts` covers Turborepo `monorepo` layer, `turbo.json`, `packages/*` globs, and non-matching single-app paths.
- `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check` pass with 0 errors and all `SKILL.md` ≤ 120 lines.

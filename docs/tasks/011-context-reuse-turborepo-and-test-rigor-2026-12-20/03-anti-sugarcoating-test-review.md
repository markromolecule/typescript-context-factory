---
title: "Anti-Sugarcoating Test Rigor & Review Test Integrity Check"
type: phase
parent: "./TASK.md"
phase: "03"
task_branch: "feat/011-context-reuse-turborepo-and-test-rigor"
base_commit: "0333226"
status: done # planned | in-progress | done
created: "2026-12-20"
tags: [task, phase, testing, review]
---

# Phase 03: Anti-Sugarcoating Test Rigor & Review Test Integrity Check

## Objective

- Harden `/test` and `/review` with structural anti-sugarcoating guardrails—spec-first test derivation, banned mock-echo/weak-assertion patterns, mandatory failure-sensitivity probes on critical invariants, a structured Invariant & Probe Matrix, and an independent `/review` Test Integrity Check.

## Prerequisites

- Phase `02` completed (`status: done`).
- Active branch must match `feat/011-context-reuse-turborepo-and-test-rigor` before editing files.

## Scope & Files

- **In Scope:**
  - `.skills/engineering/test/SKILL.md` — Add spec-first contract derivation step, mandatory failure-sensitivity verification (TDD red→green or temporary targeted mutation probe on 1–2 highest-risk invariants per touched contract), and required Invariant & Probe Matrix output; keep ≤ 120 lines.
  - `.skills/engineering/test/references/adversarial-testing.md` — Add **Banned Sugarcoating Anti-Patterns** (mock-echo assertions, copy-paste production math, boundary-bypassing internal mocks, weak `toBeDefined()`/`toBeTruthy()`/`status < 500` assertions, happy-path-only suites), **Failure-Sensitivity Probe Procedure** (break invariant → confirm failure → revert → confirm green), and the **Invariant & Probe Matrix** template.
  - `.skills/engineering/review/SKILL.md` & `.skills/engineering/review/references/review-checklist.md` — Add **Test Integrity Audit** checking new/changed tests for tautologies, mock-echo assertions, over-mocked internal boundaries, and missing negative/adversarial coverage; keep `SKILL.md` ≤ 120 lines.
- **Out of Scope:**
  - Adding external mutation-testing packages (e.g., Stryker) or modifying host test runner configs.
- **Applicable Rules & Principles:** [`.rules/typescript/api/testing.md`](../../../.rules/typescript/api/testing.md), [`.rules/typescript/database/testing-data-access-layer.md`](../../../.rules/typescript/database/testing-data-access-layer.md), [`.principles/liskov-substitution.md`](../../../.principles/liskov-substitution.md), [`.principles/dependency-inversion.md`](../../../.principles/dependency-inversion.md).

## Tasks

- [x] `03.1` — Update `.skills/engineering/test/SKILL.md` and `references/adversarial-testing.md` with spec-first derivation, Banned Sugarcoating Anti-Patterns, Failure-Sensitivity Probe Procedure, and Invariant & Probe Matrix.
- [x] `03.2` — Update `.skills/engineering/review/SKILL.md` and `references/review-checklist.md` with the Test Integrity Audit check.
- [x] `03.3` — Run full factory verification suite (`pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`).

## Verification

- **Checks:** `pnpm typecheck && pnpm test && pnpm validate:strict && pnpm format:check`
- **Test Cases:** Confirm `SKILL.md` line budgets (≤ 120 lines), schema/link integrity, and all unit tests pass cleanly; run a failure-sensitivity check on the new Phase 02 routing tests (confirming a deliberately broken `appliesTo`/layer fails the test, then reverting).

## Risks & Rollback

- Overly heavy mutation probing could slow routine test runs: scope the mutation probe strictly to the 1–2 highest-risk invariants per touched contract (and skip when TDD red→green already proved failure). Rollback via `git checkout -- .skills/engineering/{test,review}/`.

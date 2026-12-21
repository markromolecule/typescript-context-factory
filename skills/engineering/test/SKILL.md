---
name: test
description: Design and run targeted affected-module and adversarial end-to-end tests that hunt for bugs and unconsidered edge cases without cluttering the codebase or weakening failing assertions (/test, [TEST]).
compatibility: Requires rules/typescript/api/testing.md and rules/typescript/database/testing-data-access-layer.md
tags: [test, testing, e2e, adversarial, quality]
---

# Targeted & Adversarial End-to-End Testing

Verify changed modules thoroughly by testing **affected boundaries end-to-end** and actively trying to **break** the implementation to surface bugs or unconsidered use cases—without polluting the codebase.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (adversarial test design, boundary verification, root-cause diagnosis, anti-mess hygiene).
- **Specialist Consultants (lazy-loaded only if touched):** [`db-agent`](../../../agents/db-agent/AGENT.md) (isolated DB migrations, constraints, pagination, and transaction rollback tests).
- **Governing Rules & Reference:**
  - [`references/adversarial-testing.md`](./references/adversarial-testing.md) — anti-mess scoping, failure-seeking edge-case matrix, and signal-preservation rules.
  - [`rules/typescript/api/testing.md`](../../../rules/typescript/api/testing.md), [`rules/typescript/database/testing-data-access-layer.md`](../../../rules/typescript/database/testing-data-access-layer.md), & [`rules/typescript/ui/testing-ui.md`](../../../rules/typescript/ui/testing-ui.md).

## Core Principle: A Failing Test Is Signal, Not a Nuisance

Do **not** write tests solely to rubber-stamp the happy-path deliverables in `TASK.md`. Probe real end-to-end flows and adversarial failure modes:

- **Bug inside agreed spec:** Fix the production code (≤ 3 attempts) and re-run affected tests until green.
- **Unconsidered product edge case / spec gap:** Keep the finding intact and escalate to the user (update `CONTEXT.md` / ADR) rather than guessing.
- **Never** weaken assertions, skip tests, or delete legitimate failing checks just to force a pass.

## Procedure

### 1. Scope Strictly to Affected Modules (Anti-Mess Rule)

- Inspect `git diff` (or `TASK.md` scope) to identify only the modules, routes, hooks, queries, or UI flows touched by this change.
- Match the host repo's existing test runner, directory conventions, and fixtures—never add duplicate test harnesses or production test-only hacks.

### 2. Design Spec-First Targeted + Adversarial Cases (Before Reading Internals)

Consult [`references/adversarial-testing.md`](./references/adversarial-testing.md) and derive cases from `CONTEXT.md`, accepted ADRs, and public contracts/schemas **before** inspecting internal implementation bodies:

- **End-to-end contract path:** Exercise the real entry point through validation, business logic, persistence/fake boundary, and response mapping (e.g., `POST /api/<feature>` → DTO + DB state) using independent concrete expected oracles—never recomputing expected values via the production helper under test.
- **Failure & edge-case probes:** Include at least one negative/boundary/failure case per touched contract (invalid payloads, auth/tenant isolation, duplicate/concurrent requests, invalid state transitions, partial failure rollback, error-shape hygiene).
- **Zero sugarcoating:** Enforce every rule in the Banned Sugarcoating Anti-Patterns section of [`adversarial-testing.md`](./references/adversarial-testing.md) (no mock-echo tests, no boundary-bypassing internal mocks, no weak `toBeDefined()`/`status < 500` assertions).
- **Regression lock:** Add a focused test for every bug fixed during execution or review.

### 3. Verify Failure Sensitivity, Run Suites & Triage Failures

- **Prove tests can fail (mandatory on critical invariants):** For the 1–2 highest-risk invariants per touched contract, verify failure sensitivity via **TDD red→green** (test failed before the fix/feature) **or** a **Targeted Mutation Probe** per [`adversarial-testing.md`](./references/adversarial-testing.md) (temporarily break the invariant → run the affected test → confirm it fails → immediately revert the probe and re-run green). Rewrite any test that stays green while its invariant is broken.
- Execute only the affected test files/suites first, then run the full project test/typecheck gate if fast and applicable.
- For any failure: diagnose root cause, distinguish **code bug** (fix & re-run, ≤ 3 attempts) vs. **unconsidered use case** (pause & escalate to user).
- **Atomic test commit (on phased `task_branch`):** If new or updated tests were written, stage only those test files and create one focused `test(<scope>): ...` Conventional Commit (skip if zero files changed) before handing off to [`review`](../review/SKILL.md).
- Output the compact **Invariant & Probe Matrix** from [`adversarial-testing.md`](./references/adversarial-testing.md) before handing off to [`review`](../review/SKILL.md).

## Quality Gates

- Only affected modules and real end-to-end boundaries are tested; zero speculative clutter, leftover mutation probes, or dirty fixtures.
- Happy paths AND adversarial failure/edge cases are derived spec-first against real contracts (zero mock-echo, weak-assertion, or boundary-bypassing tests).
- Failure sensitivity verified (TDD red→green or targeted mutation probe) for critical invariants, and the Invariant & Probe Matrix is reported.
- Zero weakened/skipped assertions; all affected tests and typechecks pass cleanly before handing off to [`review`](../review/SKILL.md).

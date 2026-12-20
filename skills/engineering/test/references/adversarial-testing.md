# Adversarial & End-to-End Testing Reference

Use this reference during `test` to keep suites clean, targeted to affected modules, and ruthlessly effective at exposing real bugs and unconsidered edge cases.

## 1. Anti-Mess Scoping (Keep the Codebase Clean)

- **Scope strictly to affected modules:** Inspect `git diff` / `TASK.md` to list changed files and their direct consumers. Write and run tests only for those affected boundaries—never spray redundant tests across untouched modules.
- **Match host conventions:** Follow the repository's existing test runner, directory structure, naming (`*.test.ts` / `*.spec.ts`), and fixture helpers—never invent a second test framework or duplicate setup utilities.
- **Zero production pollution:** Never add test-only branches, `if (process.env.NODE_ENV === "test")` hacks, or exported internal-only helpers just to reach private state. Test public contracts and observable side effects.
- **Zero leftover mess:** Clean up temporary files, DB rows, timers, and mocks in teardown (`afterEach` / `afterAll`).

## 2. Failure-Seeking Mindset (Do Not Rubber-Stamp Deliverables)

Tests that only mirror the happy-path deliverable checklist confirm what you _already assumed_. A high-value test suite actively tries to **break** the implementation end-to-end:

- **Prefer real integrated boundaries over over-mocking:** Exercise the real path end-to-end where practical (e.g., HTTP route → schema validation → auth → service policy → DAL / in-memory or test DB → serialized response DTO). Mock only true external boundaries (third-party HTTP APIs, queues, clocks) via DIP/LSP-compliant fakes.
- **Treat a failing test as a WIN:** When an adversarial or E2E test fails, you discovered either:
  1. **A real bug within agreed behavior** → fix the production code cleanly and re-run affected tests (up to 3 attempts), **or**
  2. **An unconsidered edge case or spec gap** not covered in `CONTEXT.md` / ADRs → preserve the finding/test and escalate to the user for a decision.
- **Hard prohibition:** Never weaken assertions, add `.skip`, or delete a legitimate failing test just to make CI green.

## 3. Banned Sugarcoating Anti-Patterns (Never Ship These)

Reject and rewrite any test that exhibits these "pass-the-code" patterns:

- **Mock-echo tests:** Stubbing a collaborator to return `X` and asserting `expect(result).toEqual(X)` or only `expect(fn).toHaveBeenCalled()` without verifying observable state, transformation, or contract behavior.
- **Copy-paste expected-value math:** Computing expected outputs by calling the same production helper/formula under test instead of asserting independent concrete fixture values.
- **Boundary-bypassing mocks:** Mocking out validation schemas, auth/tenant middleware, serializers, or internal services when an integrated real-boundary test with external I/O fakes is practical.
- **Weak contract assertions:** Asserting `toBeDefined()`, `toBeTruthy()`, `expect.any(Object)`, or `status < 500` where exact status codes, typed error payloads, persisted rows, or strict DTO shapes should be asserted.
- **Happy-path-only suites:** Testing only valid inputs without at least one negative, boundary, authorization, or failure probe per touched contract.

## 4. Adversarial Edge-Case Matrix (Pick Only What Applies)

| Category                             | What to Probe                                                                                                                                                  | Expected Safe Behavior                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| **Input & Contract Boundaries**      | Missing/null fields, wrong types, extra unknown properties, empty/whitespace strings, huge payloads, boundary numbers (`0`, `-1`, overflow), invalid dates/IDs | Rejected at runtime schema boundary with typed `400` / validation error; unknown fields stripped or rejected |
| **Auth, Roles & Tenant Isolation**   | Unauthenticated request, expired/malformed token, unauthorized role, cross-tenant resource ID (IDOR)                                                           | Deterministic `401`/`403`/`404` with zero data leakage                                                       |
| **State, Concurrency & Idempotency** | Duplicate submissions, rapid retries, invalid state transitions, conflicting updates / unique constraint races                                                 | Idempotent result or explicit `409` conflict; no duplicate writes or corrupted state                         |
| **Failure & Partial Rollback**       | Downstream timeout/5xx, DB error mid-transaction, invalid external response                                                                                    | Atomic rollback or explicit recovery path; clean mapped error (no raw stack traces or SQL leaks)             |
| **UI / Client Flows (If Touched)**   | Loading, empty, error + retry, double-submit disabled state, keyboard navigation, form validation preserving user input                                        | Accessible states, no stuck spinners, no lost user input                                                     |

## 5. Failure-Sensitivity Probe Procedure (Prove Tests Can Fail)

Prevent tautological tests by proving at least the **1–2 highest-risk invariants per touched contract** actually trigger a failure when broken:

1. **Skip if TDD already proved it:** If the test failed red before the production fix/implementation existed and turned green after, record `TDD red→green`.
2. **Otherwise run a Targeted Mutation Probe:**
   - Temporarily introduce one minimal break in the production invariant (e.g., invert an auth/tenant check, drop a schema validation constraint, skip a rollback, or alter a routing glob).
   - Run the targeted test file and verify the relevant test **fails**.
   - **Immediately revert** the temporary break and re-run the targeted test to confirm clean green (verify `git diff` has zero leftover probe edits).
3. **Rewrite if still green:** If breaking the invariant leaves the test suite green, the test is sugarcoated—strengthen its boundary and assertions until the probe reliably fails.

## 6. Required Output: Invariant & Probe Matrix

Report this compact table at the end of `/test` instead of a generic _"all tests passed"_ line:

| Invariant / Adversarial Case | Test File | Real Boundary Exercised | Failure-Sensitivity Verified                   |
| ---------------------------- | --------- | ----------------------- | ---------------------------------------------- |
| `<contract or failure mode>` | `<path>`  | `<route/CLI/DB/fn>`     | `TDD red→green` \| `mutation probe (reverted)` |

## 7. Test Quality & Verification Checklist

- Assertions check observable contracts (HTTP status, response DTO shape, persisted state, emitted events, UI state)—not private helper call counts.
- Tests are deterministic (no flaky sleeps, wall-clock dependence, or shared mutable state across test cases).
- Zero leftover mutation probes; all affected unit, integration, and E2E tests pass cleanly alongside `typecheck` and formatter/lint checks.

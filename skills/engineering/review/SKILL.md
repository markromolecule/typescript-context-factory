---
name: review
description: Perform a holistic diff review for bugs, TypeScript rules, architectural principles, modularity, scalability, and UI DESIGN.md compliance, auto-fixing violations and re-verifying before shipping (/review, [REVIEW]).
compatibility: Requires rules/typescript/common/pragmatic-design.md and skills/engineering/refactor/SKILL.md
tags: [review, quality, typescript, principles, architecture]
---

# Holistic Rule & Principle Code Review

Audit the branch diff for bugs, security gaps, `rules/typescript/` compliance, `principles/` alignment, modularity/scalability, and UI craft—auto-remediating issues and re-verifying before shipping.

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (correctness, TypeScript rules, modularity/scalability, auto-remediation).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI components & `DESIGN.md`), [`db-agent`](../../../agents/db-agent/AGENT.md) (Prisma/Kysely split, N+1, ESR indexes), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI, secrets/env, healthchecks, release safety).
- **Supporting Skills & Reference:** [`references/review-checklist.md`](./references/review-checklist.md), [`refactor`](../refactor/SKILL.md), [`test`](../test/SKILL.md).

## Procedure

### 1. Inspect the Full Branch Diff

- Run `git diff <base_commit>...HEAD` (or `git diff` when invoked standalone), resolve exact matching rules/principles/specialists via `node <factory>/scripts/resolve-context.ts --diff <base_commit>`, and open only the matching sections in [`references/review-checklist.md`](./references/review-checklist.md).

### 2. Audit Bugs, Rules, Principles & Scalability

Evaluate the diff across five lenses:

1. **Correctness & Security:** Logic bugs, edge cases, error/async discipline, boundary runtime validation, auth/tenant isolation, no leaked internals or secrets.
2. **TypeScript Rules & Principles:** Strict type safety (no `any` or unsafe casts), dependency direction (`routes → controllers → services → data`, `apps/* → packages/*`), [SRP](../../../principles/single-responsibility.md), [DIP](../../../principles/dependency-inversion.md), [ISP](../../../principles/interface-segregation.md), [KISS](../../../principles/kiss.md).
3. **Modularity & Maintainability:** No mixed-responsibility files, circular imports, N+1 queries, dead code, or speculative abstractions.
4. **Test Integrity (Anti-Sugarcoating):** Audit new/changed tests against [`adversarial-testing.md`](../test/references/adversarial-testing.md)—flag mock-echo assertions, copy-paste expected-value math, boundary-bypassing mocks, weak assertions, or missing negative/failure coverage, and rewrite tautological tests via [`test`](../test/SKILL.md).
5. **UI Craft (If UI Touched):** Verify strict adherence to repo-root `DESIGN.md` tokens, anti-slop rules, and accessible interactive states.

### 3. Auto-Fix Violations & Re-Verify (≤ 3 Attempts)

- **Auto-fix** all `critical` / `high` / localized `medium` findings cleanly (applying [`refactor`](../refactor/SKILL.md) extraction discipline when splitting responsibilities without breaking public contracts).
- **Re-verify & commit atomically:** After applying fixes, re-run affected [`test`](../test/SKILL.md) suites (adding regression tests for any bug found), `typecheck`, and formatter/linter checks. If files changed on a phased `task_branch`, stage only the reviewed fix files and create one focused `fix(<scope>): ...` or `refactor(<scope>): ...` Conventional Commit (skip if zero files changed).
- **Circuit-breaker:** Pause and escalate to the user ONLY if a violation requires an unapproved architectural fork (`adr`) or checks still fail after 3 remediation cycles.

### 4. Report Concise Review Verdict

Summarize any findings and fixes in a compact `Severity | File:Line | Rule/Principle | Fix / Status` table, then proceed to the Pre-PR Review Gate (`⏸` default in [`execute`](../../productivity/execute/SKILL.md)) or directly to [`ship`](../../productivity/ship/SKILL.md) when full auto-ship was explicitly authorized.

## Quality Gates

- Zero unresolved bugs, security issues, or `rules/typescript/` / `principles/` violations remain in the diff.
- Any review-driven refactor preserves public contracts and passes all affected tests, typecheck, and formatting checks.
- UI changes comply with repo-root `DESIGN.md` (when applicable).
- **No-Echo discipline:** Output only the compact `Severity | File:Line | Rule/Principle | Fix / Status` verdict table—never restate rule prose.

# Rule- & Principle-Backed Code Review Checklist

Load only the layer sections touched by `git diff <base_commit>...HEAD`. Report findings concisely as `Severity | File:Line | Rule/Principle | Issue & Fix`.

## 1. Cross-Cutting Correctness, Security & TypeScript Hygiene (Always Check)

- **Correctness & Edge Cases:** Off-by-one errors, null/undefined handling, unhandled promise rejections, race conditions, resource/listener leaks, partial failure cleanup.
- **Type Safety ([`type-safety.md`](../../../../.rules/typescript/common/type-safety.md)):** No `any`, no unsafe `as` casts masking unvalidated data, exhaustive switches, strict `import type` / `export type`.
- **Runtime Validation ([`runtime-validation.md`](../../../../.rules/typescript/common/runtime-validation.md)):** Every external input (HTTP params/body/query, webhooks, env vars, external API payloads) validated at the boundary.
- **Error Handling & Async ([`error-handling.md`](../../../../.rules/typescript/common/error-handling.md), [`async-discipline.md`](../../../../.rules/typescript/common/async-discipline.md)):** Typed domain errors mapped cleanly at boundaries; no swallowed exceptions, leaked stack traces/SQL, or unbounded concurrency.
- **Modularity, Scalability & KISS ([`pragmatic-design.md`](../../../../.rules/typescript/common/pragmatic-design.md), [`module-and-imports.md`](../../../../.rules/typescript/common/module-and-imports.md)):** Single responsibility ([SRP](../../../../.principles/single-responsibility.md)), strict dependency direction, zero circular imports, no god-files (> ~200 lines mixing concerns), and no speculative pass-through abstractions ([KISS](../../../../.principles/kiss.md)).
- **Security:** Auth/authorization enforced server-side, tenant scoping verified, no hardcoded secrets/tokens, safe parameterized queries, no XSS/injection vectors.

## 2. Layer-Specific Audits (Load Only When Touched)

- **API / Backend ([`controllers-and-routes.md`](../../../../.rules/typescript/api/controllers-and-routes.md), [`service-layer.md`](../../../../.rules/typescript/api/service-layer.md), [`dto-and-serialization.md`](../../../../.rules/typescript/api/dto-and-serialization.md), [`module-architecture.md`](../../../../.rules/typescript/api/module-architecture.md)):** Thin controllers (parse → invoke → map HTTP), business policy in services with injected dependencies (DIP), explicit DTO response whitelisting (no raw DB rows leaked), `routes → controllers → services → data` direction.
- **Database ([`schema-db.md`](../../../../.rules/typescript/database/schema-db.md), [`data-access-via-db.md`](../../../../.rules/typescript/database/data-access-via-db.md), [`query-optimization-and-pagination.md`](../../../../.rules/typescript/database/query-optimization-and-pagination.md)):** Explicit column projections, indexed filters/FKs, zero N+1 queries, bounded/cursor pagination, backward-compatible migrations.
- **Hooks & Client State ([`custom-hooks.md`](../../../../.rules/typescript/hooks/custom-hooks.md), [`query-hooks.md`](../../../../.rules/typescript/hooks/query-hooks.md), [`mutation-hooks.md`](../../../../.rules/typescript/hooks/mutation-hooks.md), [`zustand-store.md`](../../../../.rules/typescript/hooks/zustand-store.md)):** Narrow hook responsibilities, proper cache invalidation/rollback, no server state duplicated into client stores.
- **UI & Design System ([`frontend.md`](../../../../.rules/typescript/ui/frontend.md), [`code-organization.md`](../../../../.rules/typescript/ui/code-organization.md), [`forms-and-validation.md`](../../../../.rules/typescript/ui/forms-and-validation.md), [`dialogs-and-overlays.md`](../../../../.rules/typescript/ui/dialogs-and-overlays.md), [`interaction-feedback.md`](../../../../.rules/typescript/ui/interaction-feedback.md)):** Follows repo-root `DESIGN.md` tokens strictly (zero hardcoded hex/AI clichés), accessible states/focus rings, UI primitives free of feature policy.

## 3. Auto-Fix vs. Escalate Rules

- **Auto-fix immediately (up to 3 cycles):** Bugs, missing validation, type-safety issues, dead code, naming/import hygiene, and localized modularity splits following `refactor` rules; re-run affected `test` + `typecheck` + `format:check` after every fix.
- **Escalate to user:** Fixes requiring an unapproved architectural fork (new library, DB schema break, public contract change) → pause and invoke `adr` / `context`.

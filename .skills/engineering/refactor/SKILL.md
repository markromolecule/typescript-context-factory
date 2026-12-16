---
name: refactor
description: Refactor and modularize complex TypeScript code into clean, maintainable, single-responsibility modules guided by .rules/typescript/ and .principles/ while preserving public contracts and behavior (/refactor, [REFACTOR]).
---

# Modular Code Refactoring

Refactor TypeScript code to improve readability, scalability, and maintainability without changing external behavior or breaking public contracts.

## Agent Role & When to Use

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md).
- **Manual:** `/refactor <file_or_module>`, `[REFACTOR]`, or requests to clean up, split, or modularize code.
- **Proactive:** When a file mixes responsibilities (e.g., controller running SQL or business rules, UI component owning fetch/business logic, god-service) or grows past ~200 lines with multiple reasons to change.

## Procedure

### 1. Load Governing Rules & Principles First

Identify the target's layer and read the matching `.rules/typescript/` files (the _what_) and their linked `.principles/` files (the _why_) before planning any split:

- **Controllers & Routes:** [controllers-and-routes.md](../../../.rules/typescript/api/controllers-and-routes.md), [module-architecture.md](../../../.rules/typescript/api/module-architecture.md), [dto-and-serialization.md](../../../.rules/typescript/api/dto-and-serialization.md), [runtime-validation.md](../../../.rules/typescript/common/runtime-validation.md) → [SRP](../../../.principles/single-responsibility.md), [OCP](../../../.principles/open-closed.md), [DIP](../../../.principles/dependency-inversion.md), [ISP](../../../.principles/interface-segregation.md), [KISS](../../../.principles/kiss.md)
- **Services & Use Cases:** [service-layer.md](../../../.rules/typescript/api/service-layer.md), [error-handling.md](../../../.rules/typescript/common/error-handling.md), [async-discipline.md](../../../.rules/typescript/common/async-discipline.md) → [SRP](../../../.principles/single-responsibility.md), [DIP](../../../.principles/dependency-inversion.md), [LoD](../../../.principles/law-of-demeter-tell-dont-ask.md), [KISS](../../../.principles/kiss.md)
- **Data Access & Database:** [data-access-via-db.md](../../../.rules/typescript/database/data-access-via-db.md), [query-optimization-and-pagination.md](../../../.rules/typescript/database/query-optimization-and-pagination.md), [data-access-via-api.md](../../../.rules/typescript/api/data-access-via-api.md) → [SRP](../../../.principles/single-responsibility.md), [DIP](../../../.principles/dependency-inversion.md), [ISP](../../../.principles/interface-segregation.md), [LoD](../../../.principles/law-of-demeter-tell-dont-ask.md)
- **Hooks & Client State:** [custom-hooks.md](../../../.rules/typescript/hooks/custom-hooks.md), [query-hooks.md](../../../.rules/typescript/hooks/query-hooks.md), [mutation-hooks.md](../../../.rules/typescript/hooks/mutation-hooks.md), [zustand-store.md](../../../.rules/typescript/hooks/zustand-store.md) → [SRP](../../../.principles/single-responsibility.md), [Composition](../../../.principles/composition-over-inheritance.md), [ISP](../../../.principles/interface-segregation.md), [DIP](../../../.principles/dependency-inversion.md)
- **UI Components:** [code-organization.md](../../../.rules/typescript/ui/code-organization.md), [frontend.md](../../../.rules/typescript/ui/frontend.md), [forms-and-validation.md](../../../.rules/typescript/ui/forms-and-validation.md), [dialogs-and-overlays.md](../../../.rules/typescript/ui/dialogs-and-overlays.md) → [SRP](../../../.principles/single-responsibility.md), [Composition](../../../.principles/composition-over-inheritance.md), [ISP](../../../.principles/interface-segregation.md), [OCP](../../../.principles/open-closed.md), [KISS](../../../.principles/kiss.md)
- **Always Apply (Cross-Cutting):** [pragmatic-design.md](../../../.rules/typescript/common/pragmatic-design.md), [type-safety.md](../../../.rules/typescript/common/type-safety.md), [module-and-imports.md](../../../.rules/typescript/common/module-and-imports.md), [naming-conventions.md](../../../.rules/global/naming-conventions.md) → [KISS](../../../.principles/kiss.md), [LSP](../../../.principles/liskov-substitution.md), [LoD](../../../.principles/law-of-demeter-tell-dont-ask.md)

### 2. Plan the Extraction

For each smell in the target file, state **what rule/principle it violates** and **where to extract it**:

- **Backend (e.g., `<feature>` controller):**
  - Keep `.controller.ts` thin: parse/validate input, invoke one use case, map results or typed errors to HTTP.
  - Extract middleware/routing to `<feature>.routes.ts` (OCP).
  - Extract input schemas to `<operation>.schema.ts` and response whitelisting to `<operation>.mapper.ts` (ISP).
  - Extract business policy, transactions, or auth decisions to `<operation>.service.ts` with injected dependencies (SRP, DIP).
  - Extract persistence queries to `<operation>.data.ts` with explicit column projections (SRP, ISP).
  - **KISS check:** For a policy-free simple read, call `<operation>.data.ts` directly from the controller—do **not** add a pass-through service.
- **Frontend:**
  - Extract state, effects, and data fetching into focused hooks (`use<Feature>.ts`).
  - Split complex views into composed presentational components with narrow props (ISP, Composition).
  - Extract shared types/schemas into dedicated files only when reused or substantial.
- **Do not over-refactor:** Skip empty placeholder files, speculative `Repository<T>` wrappers, and one-file-per-function splits ([pragmatic-design.md](../../../.rules/typescript/common/pragmatic-design.md)).

### 3. Map Contracts & Consumers

- List every exported symbol (functions, handlers, types, constants) in the target file.
- Grep all consumers across the repository so imports and public contracts stay intact.

### 4. Extract & Sync Imports

- Place extracted files using the host's module convention (operation-first `src/modules/<feature>/<operation>/` by default, or existing layer folders) with action-first names and role suffixes (`.schema.ts`, `.mapper.ts`, `.errors.ts`, `.service.ts`, `.data.ts`)—never generic `helpers.ts`, `handler.ts`, or `manager.ts`.
- Enforce strict dependency direction:
  - **Backend:** `routes → controllers → services → data`
  - **Frontend:** `features/routes → hooks/services → adapters` and `composed components → UI primitives`
- Use `import type` / `export type` for type-only references.
- Expose cross-module APIs only through a narrow `index.ts` (no deep cross-module imports, no monolithic barrels, no circular dependencies).

### 5. Verify Behavioral Equivalence

- Run `pnpm typecheck` (`tsc --noEmit`), formatting/lint checks (`pnpm format:check`), and all affected tests (`pnpm test`).
- If coverage is missing for extracted boundaries, follow [api/testing.md](../../../.rules/typescript/api/testing.md) or [testing-data-access-layer.md](../../../.rules/typescript/database/testing-data-access-layer.md).
- Fix any regression or revert cleanly—never weaken assertions.

## Quality Gates

- Every extraction is justified by a specific `.rules/typescript/` rule and `.principles/` principle, with no pass-through or speculative abstractions.
- Strict dependency direction holds with zero circular dependencies and zero deep cross-module imports.
- All type-only imports/exports use `import type` / `export type`.
- Public API contracts, route signatures, and exported types remain unchanged with no dead code left behind.
- Typecheck, lint/format, and 100% of affected tests pass.

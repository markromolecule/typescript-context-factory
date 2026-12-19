---
name: module-architecture
description: Organize backend capabilities as operation-first modules with explicit transport, policy, and persistence boundaries.
scope: Backend modules, DTOs, routes, controllers, services, data access, and their tests.
appliesTo: ["**/src/modules/**/*.ts", "**/src/features/**/*.ts"]
layers: ["controllers", "services", "data"]
principles:
  [
    ".principles/single-responsibility.md",
    ".principles/dependency-inversion.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
    ".principles/kiss.md",
  ]
alwaysApply: false
---

# Backend Module Architecture

## Required shape

Organize each backend capability under `src/modules/<feature>/`. The default groups each use case in an operation folder. An established host may retain layer-based folders while preserving the same responsibility and public-contract boundaries.

### Default layout: operation-first

For a new capability, group the artifacts of each use case in an operation subfolder:

```text
src/modules/<feature>/
├── index.ts                          # Public contract for cross-module imports
├── <feature>.data.ts                 # Only mechanics shared by multiple operations
└── <operation>/                      # E.g., create-order/, get-order/
    ├── <operation>.schema.ts
    ├── <operation>.types.ts
    ├── <operation>.controller.ts     # E.g., create-<operation>.controller.ts
    ├── <operation>.service.ts        # E.g., create-<operation>.service.ts
    ├── <operation>.data.ts
    ├── <operation>.mapper.ts
    └── <operation>.test.ts
```

### Layer-based alternative

Layer-based folders remain allowed for an established host convention. Keep transport, policy, persistence, and DTO responsibilities explicit; do not add placeholder files or migrate a host solely to match this example:

```text
src/modules/<feature>/
├── index.ts                          # Public contract for cross-module imports
├── <feature>.routes.ts               # Route composition and middleware
├── controllers/                      # HTTP/transport input validation & response mapping
│   ├── create-<operation>.controller.ts
│   ├── update-<operation>.controller.ts
│   ├── get-<operation>.controller.ts
│   └── delete-<operation>.controller.ts
├── services/                         # Business policy, orchestration, transactions
│   ├── create-<operation>.service.ts
│   ├── update-<operation>.service.ts
│   └── get-<operation>.service.ts
├── data/                             # Persistence & database queries
│   ├── <feature>.data.ts             # Mechanics shared by multiple operations
│   ├── create-<operation>.data.ts
│   └── get-<operation>.data.ts
└── dto/                              # Schemas, types, and serialization mappers
    ├── create-<operation>.dto.ts
    ├── <operation>.schema.ts
    └── <operation>.types.ts
```

Add only files with a responsibility in the operation or layer. Use `types`, `errors`, `mapper`, `schema`, `policy`, `events`, and tests as role suffixes when they are needed; do not create empty files. Feature-root files are shared by multiple operations, never an alternate operation dump. `src/features/<feature>/` is an established-host compatibility root and follows the same shape when a host has adopted it.

- Organize the default backend shape as `src/modules/<feature>/<operation>/`. Preserve an established host's layer-based folder convention when it keeps the same responsibility and public-contract boundaries; keep only genuinely shared concerns at the feature root.
- Expose cross-module behavior through the feature `index.ts`; do not use deep imports or sideways operation imports.
- **Monorepo / Turborepo workspaces:** `src/` refers to each backend app or package's source root (e.g., `apps/api/src/modules/`, `packages/db/src/`). Place shared validation schemas and DTO contracts in a shared workspace package (`packages/*`) consumed through public package exports; never import directly from another `apps/*` workspace or deep internal package paths.

## Dependency direction

`routes → controllers → services → data`

- Routes compose middleware and map paths to controllers.
- Controllers validate transport input, invoke one use case, and map results or typed errors to HTTP.
- Services own business policy, orchestration, authorization-sensitive decisions, transactions, and side-effect ordering.
- Data functions own persistence or remote-source mechanics and return domain-oriented values.
- DTO schemas are the single input-validation source at the transport boundary. Do not use DTOs as database models.
- A lower layer must not import a higher layer, and one module must use another module through an explicit public contract rather than its internals.

Use `dto-and-serialization.md` for the operation's request-to-domain and response mapping contract. It complements this module boundary without duplicating runtime validation or controller response-safety rules.
Use `testing.md` for operation-boundary test ownership and `testing-data-access-layer.md` for database and network adapter test mechanics.

## Naming

- Give operation files a role suffix such as `.types.ts`, `.errors.ts`, `.mapper.ts`, `.schema.ts`, `.policy.ts`, `.events.ts`, `.controller.ts`, `.service.ts`, `.data.ts`, `.routes.ts`, or the host test suffix.
- Name a single-record operation with a singular feature: `delete-sample.service.ts`. Name a genuinely multi-record operation with a plural feature: `delete-samples.service.ts`.
- Use action-first filenames and exported symbols, such as `updateSampleService` and `deleteSamplesController`.
- Do not use generic filenames such as `handler.ts`, `helpers.ts`, or `manager.ts` inside a feature module.

## Verification

Unit-test services with fake data dependencies, test controllers for validation and response mapping, test data behavior at its real boundary, and add a route integration test for authentication, authorization, and middleware composition.

## Governing Principles

- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Partition routes, controllers, services, data access, and DTOs by actor and boundary without creating empty placeholder layers.
- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Maintain strict downward dependency direction (`routes → controllers → services → data`) and isolate cross-module dependencies behind public contracts.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Consume other modules only through their public `index.ts` contract; prohibit deep or sideways imports into internal operations.
- [Keep It Simple, Stupid (KISS)](../../../.principles/kiss.md) — Create only files that carry a real responsibility and preserve established layer conventions rather than adding ceremony.

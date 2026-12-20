---
title: TypeScript API Rules Index
type: index
tags: [rules, typescript, api, backend]
---

# API & Backend Rules (`rules/typescript/api/`)

Engineering standards for backend TypeScript APIs: thin HTTP transport layers, explicit DTO boundaries, testable service orchestration, dual-surface endpoint documentation, and boundary testing.

## Rules

| Rule                 | File                                                       | Summary                                                                                                                              |
| -------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| API Documentation    | [`api-documentation.md`](./api-documentation.md)           | Document every HTTP/RPC endpoint in OpenAPI 3.1 (Scalar/Swagger) derived from validation schemas + synchronized `docs/api/` Markdown |
| Controllers & Routes | [`controllers-and-routes.md`](./controllers-and-routes.md) | Keep HTTP transport thin, validated, framework-idiomatic, and isolated from business/data logic                                      |
| Data Access via API  | [`data-access-via-api.md`](./data-access-via-api.md)       | Typed, observable, testable adapters for external or internal HTTP services                                                          |
| DTO & Serialization  | [`dto-and-serialization.md`](./dto-and-serialization.md)   | Keep validated requests, domain values, persistence inputs, and public responses explicitly separate                                 |
| Module Architecture  | [`module-architecture.md`](./module-architecture.md)       | Operation-first backend modules with explicit `routes → controllers → services → data` boundaries                                    |
| Service Layer        | [`service-layer.md`](./service-layer.md)                   | Multi-step business workflows and invariants in testable services with injected dependencies                                         |
| Backend Testing      | [`testing.md`](./testing.md)                               | Focused boundary tests across controllers, services, serializers, and public contracts                                               |

<!-- factory-index:start -->

### Generated coverage links

- [`api-documentation.md`](api-documentation.md)
- [`controllers-and-routes.md`](controllers-and-routes.md)
- [`data-access-via-api.md`](data-access-via-api.md)
- [`dto-and-serialization.md`](dto-and-serialization.md)
- [`module-architecture.md`](module-architecture.md)
- [`service-layer.md`](service-layer.md)
- [`testing.md`](testing.md)

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`common/`](../common/README.md) (validation, errors, async), [`database/`](../database/README.md) (Prisma/Kysely persistence)
- **Governing Principles & ADRs:** [`principles/`](../../../principles/README.md), [`ADR-0006`](../../../docs/adr/ADR-0006-dual-surface-api-documentation-standard.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`test`](../../../skills/engineering/test/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md), [`ship`](../../../skills/productivity/ship/SKILL.md)

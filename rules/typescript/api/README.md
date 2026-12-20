---
title: TypeScript API Rules Index
type: index
tags: [rules, typescript, api, backend]
---

# API & Backend Rules (`rules/typescript/api/`)

Engineering standards for backend TypeScript APIs: thin HTTP transport layers, explicit DTO boundaries, testable service orchestration, dual-surface endpoint documentation, and boundary testing.

## Rules

<!-- factory-index:start -->

| Entry                                                    | Summary                                                                                                                                                                        |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [`api-documentation.md`](api-documentation.md)           | Document every HTTP/RPC endpoint in interactive OpenAPI 3.1 specs (Scalar or Swagger) derived from validation schemas and keep domain-grouped docs/api/ Markdown synchronized. |
| [`controllers-and-routes.md`](controllers-and-routes.md) | Keep HTTP transport code thin, validated, framework-idiomatic, and separate from business/data logic.                                                                          |
| [`data-access-via-api.md`](data-access-via-api.md)       | Implement typed, observable, and testable access to external or internal HTTP APIs.                                                                                            |
| [`dto-and-serialization.md`](dto-and-serialization.md)   | Keep each backend operation's validated request, domain values, persistence inputs, and public response explicitly separate.                                                   |
| [`module-architecture.md`](module-architecture.md)       | Organize backend capabilities as operation-first modules with explicit transport, policy, and persistence boundaries.                                                          |
| [`service-layer.md`](service-layer.md)                   | Place multi-step business workflows and invariants in testable services with explicit dependencies.                                                                            |
| [`testing.md`](testing.md)                               | Assign focused tests to backend operation boundaries while retaining database and network adapter testing ownership.                                                           |

<!-- factory-index:end -->

## Connected To

- **Parent Hub:** [`rules/typescript/README.md`](../README.md)
- **Related Domains:** [`common/`](../common/README.md) (validation, errors, async), [`database/`](../database/README.md) (Prisma/Kysely persistence)
- **Governing Principles & ADRs:** [`principles/`](../../../principles/README.md), [`ADR-0006`](../../../docs/adr/ADR-0006-dual-surface-api-documentation-standard.md)
- **Agents & Skills:** [`architect-agent`](../../../agents/architect-agent/AGENT.md), [`test`](../../../skills/engineering/test/SKILL.md), [`review`](../../../skills/engineering/review/SKILL.md), [`ship`](../../../skills/productivity/ship/SKILL.md)

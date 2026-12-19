---
name: dto-and-serialization
description: Keep each backend operation's validated request, domain values, persistence inputs, and public response explicitly separate.
scope: Backend request schemas, DTO types, controllers, response mappers, and serialized API outputs.
appliesTo:
  [
    "**/src/modules/**/*.schema.ts",
    "**/src/modules/**/*.types.ts",
    "**/src/modules/**/*.mapper.ts",
    "**/src/modules/**/*.controller.ts",
    "**/src/features/**/*.schema.ts",
    "**/src/features/**/*.types.ts",
    "**/src/features/**/*.mapper.ts",
    "**/src/features/**/*.controller.ts",
  ]
layers: ["controllers", "services", "data"]
principles:
  [
    ".principles/interface-segregation.md",
    ".principles/single-responsibility.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
  ]
alwaysApply: false
---

# DTO and Serialization

## Per-operation boundary contract

- Define one operation request schema at the transport boundary and derive its request type from that schema. Follow `runtime-validation.md` for parsing and type derivation details.
- Explicitly map validated request DTO values to domain values and persistence inputs. A service accepts domain values and typed dependencies; do not pass `req` or `res` into a service or use a transport DTO as a persistence model.
- Explicitly map domain or persistence values to a public response with a named whitelist of fields. An internal field is not serialized merely because it exists on a returned row; see `controllers-and-routes.md` for response-safety ownership.
- Define the public meaning of missing, `undefined`, and `null` for each response field. Keep optionality deliberate at the public boundary instead of forwarding storage representation.

## Reuse

- Reuse the same explicit output mapper for a single result and each item in a collection when their public contract is the same.

Malformed input must not reach the service. Keep request parsing and validation rules in `runtime-validation.md`; keep controller error mapping in `controllers-and-routes.md` rather than repeating either policy here.

## Governing Principles

- [Interface Segregation Principle](../../../.principles/interface-segregation.md) — Whitelist only the fields each public response contract requires instead of exposing full internal or persistence records.
- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Keep transport request DTOs, domain values, persistence inputs, and serialized public outputs strictly separated by boundary.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Apply the documented DTO and serialization mapper exception when projecting passive nested payloads while keeping domain models encapsulated.

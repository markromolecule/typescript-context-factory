---
name: runtime-validation
description: Mandate runtime validation at all I/O boundaries, infer TypeScript types directly from schemas, and handle parsing errors safely.
scope: Request inputs, route handlers, API client responses, environment variables, webhooks, and local storage.
appliesTo: ["**/*.ts", "**/*.tsx"]
layers: ["controllers", "services", "io", "adapters"]
principles:
  [
    ".principles/kiss.md",
    ".principles/law-of-demeter-tell-dont-ask.md",
    ".principles/single-responsibility.md",
  ]
alwaysApply: true
---

# Runtime Validation and Boundaries

## Zero-trust at system boundaries

- Treat all external and boundary data as untrusted: HTTP request bodies, route parameters, query strings, headers, environment variables, database raw outputs, 3rd-party webhook payloads, and browser storage.
- Parse boundary data using a schema validation library (e.g. Zod, Valibot, or ArkType) before passing the payload into domain services or business logic.

## Single source of truth

- Derive TypeScript types directly from runtime schemas (e.g. `export type CreateUserDto = z.infer<typeof CreateUserSchema>`) rather than manually maintaining parallel interfaces.
- Avoid duplicate manual interfaces that can silently drift from runtime validation rules.

## Safe parsing and structured issues

- Default to safe parsing (`schema.safeParse(data)`) to prevent unhandled runtime exceptions during input validation.
- Convert schema parsing errors into structured, user-actionable problem responses (e.g. RFC 7807 problem details or standard validation error payloads) indicating the invalid field path and rule violation.
- Do not expose sensitive internal error stacks or internal database schema details in client-facing validation errors.

## Transformations and sanitization

- Use schema transformations (`.transform()`, `.trim()`, `.toLowerCase()`, coercion) at the boundary layer so that domain models receive normalized, pristine data.
- Parse query/header values with explicit accepted representations and bounds. Do not use generic Boolean coercion for textual flags: the string "false" is truthy. Test false, zero, empty, missing, repeated, and malformed input where applicable.

## Governing Principles

- [Keep It Simple, Stupid (KISS)](../../../.principles/kiss.md) — Derive TypeScript types directly from declarative runtime schemas as a single source of truth instead of maintaining parallel interfaces or custom validation engines.
- [Law of Demeter and Tell, Don't Ask](../../../.principles/law-of-demeter-tell-dont-ask.md) — Apply the documented input-validation exception to traverse nested untrusted boundary payloads before handing normalized data to domain code.
- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Confine zero-trust parsing, sanitization, and error formatting to the I/O boundary so domain logic operates on pristine typed models.

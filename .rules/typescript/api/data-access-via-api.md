---
name: data-access-via-api
description: Implement typed, observable, and testable access to external or internal HTTP APIs.
scope: API clients, remote repositories, transport adapters, and response mapping.
appliesTo:
  ["**/*.data.ts", "**/src/**/api/**/*.ts", "**/src/**/services/**/*.ts"]
layers: ["data", "services"]
principles:
  [
    ".principles/dependency-inversion.md",
    ".principles/single-responsibility.md",
    ".principles/interface-segregation.md",
  ]
alwaysApply: false
---

# Data Access via API

- Centralize base URL, authentication, timeouts, serialization, and response decoding in a client adapter.
- Accept dependencies such as `fetch`, clock, or client instances when isolation improves testing.
- Validate untrusted responses before mapping them to domain types.
- Distinguish network, timeout, authentication, rate-limit, validation, and remote-domain failures.
- Retry only idempotent operations and only for transient failures; use bounded backoff and honor `Retry-After`.
- Forward cancellation signals and correlation/request IDs where supported.
- Never log credentials, tokens, or sensitive response bodies.
- Keep caching policy above the raw client unless the API contract requires transport caching.

Name operations for domain intent (`getUser`, `searchUsers`) and keep endpoint details inside the adapter. Test request construction, mapping, cancellation, and each meaningful failure class with mocked transport boundaries.

## Governing Principles

- [Dependency Inversion Principle](../../../.principles/dependency-inversion.md) — Isolate external HTTP transport behind domain-intent adapter functions and accept `fetch`, clock, or client dependencies for testable boundaries.
- [Single Responsibility Principle](../../../.principles/single-responsibility.md) — Confine base URLs, authentication, timeouts, retries, and response decoding to the adapter while keeping business and caching policy above it.
- [Interface Segregation Principle](../../../.principles/interface-segregation.md) — Expose narrow, domain-intent operations (`getUser`, `searchUsers`) instead of leaking raw endpoint or transport surfaces to callers.

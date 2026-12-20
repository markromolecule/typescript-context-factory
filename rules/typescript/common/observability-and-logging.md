---
name: observability-and-logging
description: Standardize structured JSON logging with correlation IDs, PII/secret redaction, liveness/readiness health endpoints, and graceful shutdown in TypeScript services.
scope: Backend services, HTTP middleware, workers, loggers, telemetry hooks, healthchecks, and process lifecycles.
appliesTo:
  [
    "**/*.controller.ts",
    "**/*.routes.ts",
    "**/*.service.ts",
    "**/src/**/logger/**/*.ts",
    "**/src/**/telemetry/**/*.ts",
    "**/src/**/health/**/*.ts",
    "**/src/**/server/**/*.ts",
    "**/app/api/**/*.ts",
  ]
layers: ["observability", "services", "controllers", "api"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/dependency-inversion.md",
    "principles/kiss.md",
  ]
alwaysApply: false
---

# Observability, Logging, and Runtime Lifecycle

## Structured logging and redaction

- Emit structured JSON logs via an injected logger interface (`info`, `warn`, `error`) with consistent fields: `event`, `requestId` / `traceId`, `durationMs`, and bounded domain IDs.
- Never use raw `console.log` in production server modules; never log secrets, tokens, cookies, passwords, payment data, or raw request bodies containing PII.
- Log unexpected faults once at the boundary with serialized error `name`, `message`, and `cause` rather than spamming duplicate logs at every catch layer.

```typescript
// NON-CONFORMING: Unstructured log leaking sensitive headers/payload
console.log("Failed request", req.headers, req.body, err);

// CONFORMING: Structured boundary log with correlation ID and safe metadata
logger.error({
  event: "order.create.failed",
  requestId: ctx.requestId,
  orderId: cmd.orderId,
  err: { name: err.name, message: err.message },
});
```

## Healthchecks and graceful shutdown

- Expose distinct liveness (`/healthz` — process alive, zero external I/O) and readiness (`/readyz` — verifies critical DB/dependency reachability with short timeouts, returning `503` when degraded).
- Handle `SIGTERM` and `SIGINT` cleanly: stop accepting new traffic, drain in-flight requests/jobs within a bounded timeout, close DB/queue pools, and exit deterministically.
- Propagate request/correlation IDs across outbound HTTP calls (`x-request-id` / `traceparent`) and background jobs so multi-service failures stay traceable.

## Verification

Test log redaction on sensitive fields, `/healthz` vs. `/readyz` degraded responses, correlation ID propagation, and graceful shutdown draining.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Keep telemetry formatting, redaction, and liveness/readiness probes decoupled from core domain logic.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Inject narrow logger/telemetry abstractions instead of coupling services directly to concrete vendors or globals.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Favor concise structured JSON events and simple liveness/readiness probes over heavy custom logging wrappers.

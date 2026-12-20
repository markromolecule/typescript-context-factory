---
name: security-and-auth
description: Enforce server-side authentication, tenant-scoped authorization, safe output/injection hygiene, webhook signature verification, and secret/PII redaction across TypeScript boundaries.
scope: API routes, controllers, services, auth middleware, session handlers, webhooks, and outbound HTTP adapters.
appliesTo:
  [
    "**/*.controller.ts",
    "**/*.routes.ts",
    "**/*.service.ts",
    "**/src/**/auth/**/*.ts",
    "**/src/**/middleware/**/*.ts",
    "**/src/**/routers/**/*.ts",
    "**/app/api/**/*.ts",
    "**/pages/api/**/*.ts",
    "**/webhooks/**/*.ts",
  ]
layers: ["security", "controllers", "services", "api"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/dependency-inversion.md",
    "principles/kiss.md",
  ]
alwaysApply: false
---

# Security and Authorization

## Server-side authN, authZ, and tenant isolation

- Authenticate callers at the transport boundary and enforce authorization policies in the service/domain layer—never trust client-supplied `userId`, `tenantId`, `role`, or `isAdmin` flags.
- Scope every multi-tenant read and mutation by the verified `actor.tenantId` inside the query/repository predicate so cross-tenant IDs fail closed (403/404).
- Default-deny new endpoints, server actions, and webhook handlers; mark public routes explicitly.

```typescript
// NON-CONFORMING: Trusts body tenantId and skips ownership check
export async function archiveOrder(
  db: Db,
  input: { orderId: string; tenantId: string },
) {
  return db.order.update({
    where: { id: input.orderId },
    data: { archived: true },
  });
}

// CONFORMING: Derives tenant scope from verified server actor
export async function archiveOrder(db: Db, actor: AuthActor, orderId: OrderId) {
  const updated = await db.order.updateMany({
    where: { id: orderId, tenantId: actor.tenantId },
    data: { archived: true },
  });
  if (updated.count === 0)
    return { success: false, error: "OrderNotFound" } as const;
  return { success: true, data: { orderId } } as const;
}
```

## Input, webhook, and transport hygiene

- Verify third-party webhook HMAC signatures using constant-time comparison (`crypto.timingSafeEqual`) against the raw request body and enforce timestamp replay windows.
- Guard outbound user-supplied URLs against SSRF (allowlist schemes/hosts, block private/loopback IP ranges) and never interpolate untrusted input into SQL, shell commands, or `dangerouslySetInnerHTML`.
- Apply explicit rate limits to auth, password-reset, OTP, and public write endpoints; configure narrow CORS origins instead of wildcard credentials.
- Never log passwords, session tokens, API keys, raw `Authorization` headers, or unredacted PII; keep secrets in runtime env validated at startup (`runtime-validation.md`).

## Verification

Test unauthenticated access (401), cross-tenant/insufficient-role denial (403/404), tampered or replayed webhook signatures, and sanitized error/log outputs.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Separate transport authentication from domain authorization policies and tenant-scoped data predicates.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Inject verified `AuthActor` / policy boundaries into services rather than reading ambient global request state.
- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Enforce default-deny access and explicit tenant predicates over ad-hoc conditional bypasses.

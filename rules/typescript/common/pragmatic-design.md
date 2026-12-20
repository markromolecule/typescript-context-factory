---
name: pragmatic-design
description: "Enforce pragmatic TypeScript design: YAGNI, KISS, composition over inheritance, and unified Law of Demeter / tell-don't-ask with explicit DTO and boundary exceptions."
scope: TypeScript and TSX files across applications, modules, and components.
appliesTo: ["**/*.ts", "**/*.tsx"]
layers: ["common", "services", "models", "controllers", "ui"]
principles:
  [
    "principles/kiss.md",
    "principles/composition-over-inheritance.md",
    "principles/law-of-demeter-tell-dont-ask.md",
    "principles/open-closed.md",
  ]
alwaysApply: true
---

# Pragmatic Design Principles

## Present-need scope and minimal implementation

- Implement only what active requirements or accepted contracts demand (YAGNI). Ban speculative generic repositories, pass-through wrappers, and strategy hierarchies built for hypothetical variants; introduce an abstraction only when a second concrete implementation or documented contract warrants it.
- Favor straight-line code, standard library APIs, and declarative schemas over custom pipelines, reflective metaprogramming, or premature micro-frameworks (KISS).

## Composition and behavioral delegation

- Prefer composing small focused functions/collaborators over multi-level class inheritance hierarchies. Accept a single concrete implementation until real variation exists.
- Tell the owner of domain state to execute business operations (`order.applyDiscount(rate)`) instead of traversing deep object graphs (`order.getCustomer().getLoyalty().setPoints(...)`).

## Concrete TypeScript contrasts

```typescript
// NON-CONFORMING: Speculative visitor pipeline + fragile inheritance
class Pipeline<T> {
  private rules: Array<(v: T) => string | null> = [];
  add(rule: (v: T) => string | null): this {
    this.rules.push(rule);
    return this;
  }
  run(target: T): string[] {
    return this.rules.flatMap((r) => r(target) ?? []);
  }
}

// CONFORMING: Direct declarative schema + focused composed collaborators
import { z } from "zod";

export const SignupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
export type SignupInput = z.infer<typeof SignupSchema>;

export async function updateUserEmail(
  user: { readonly id: string; readonly email: string },
  newEmail: string,
  deps: { log: (id: string, action: string) => void },
) {
  deps.log(user.id, `email_updated_to_${newEmail}`);
  return { ...user, email: newEmail };
}
```

```typescript
// NON-CONFORMING (Domain LoD violation): Reaches through internals to mutate state
if (order.getCustomer().getLoyalty().getTier() === "VIP") {
  order.getPaymentDetails().setDiscount(rate);
}

// CONFORMING (Domain): Delegate to aggregate owner
order.applyLoyaltyPromotion(rate);

// CONFORMING (DTO Exception): Reading nested passive DTOs/payloads is permitted
export const toEmailResponse = (dto: {
  profile: { contact: { email: string } };
}) => ({
  email: dto.profile.contact.email.toLowerCase(),
});
```

## Exceptions & Invariants

1. **Accepted Public Contracts & Boundaries:** Stable public APIs, multi-tenant scoping, authorization, and data integrity invariants remain strictly binding.
2. **Passive DTOs & Mappers:** Inspecting nested properties in passive DTOs, API responses, schema parsers, and serialization mappers does not violate Law of Demeter.
3. **Fluent Pipelines:** Chaining on fluent query builders, promises, and array transforms (`map().filter()`) is explicitly permitted.

## Governing Principles

- [Keep It Simple, Stupid (KISS)](../../../principles/kiss.md) — Choose the clearest, most direct implementation for present requirements over custom pipelines or premature indirection.
- [Composition over Inheritance](../../../principles/composition-over-inheritance.md) — Assemble focused collaborator functions and objects when real variation exists rather than deep class hierarchies.
- [Law of Demeter and Tell, Don't Ask](../../../principles/law-of-demeter-tell-dont-ask.md) — Command domain state owners directly while permitting nested reads on passive DTOs, schema validators, mappers, and fluent pipelines.
- [Open/Closed Principle](../../../principles/open-closed.md) — Introduce polymorphic strategies only when actual variants or accepted contracts require extension.

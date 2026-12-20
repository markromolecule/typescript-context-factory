---
name: testing-ui
description: Verify frontend components and user journeys with behavior-first accessible queries, network-boundary mocks, and explicit loading, error, and keyboard-interaction coverage.
scope: Component tests, hook integration tests, browser E2E tests, accessibility assertions, and frontend test fixtures.
appliesTo:
  [
    "**/src/**/components/**/*.test.tsx",
    "**/src/**/components/**/*.spec.tsx",
    "**/src/features/**/*.test.tsx",
    "**/src/features/**/*.spec.tsx",
    "**/app/**/*.test.tsx",
    "**/app/**/*.spec.tsx",
    "**/e2e/**/*.ts",
    "**/*.e2e.ts",
    "**/*.e2e.tsx",
  ]
layers: ["ui", "components", "testing"]
principles:
  [
    "principles/single-responsibility.md",
    "principles/dependency-inversion.md",
    "principles/liskov-substitution.md",
  ]
alwaysApply: false
---

# Frontend and UI Testing

## Behavior-first queries and user interactions

- Query elements the way users and assistive technology find them: prefer `getByRole`, `getByLabelText`, and `getByText` over brittle CSS selectors, internal component names, or `data-testid` fallbacks.
- Simulate real user input (`userEvent` / Playwright locators) rather than calling internal React state setters or component props directly.
- Assert visible user outcomes (rendered text, disabled/busy states, ARIA attributes, focus movement, URL/navigation changes) instead of snapshot dumps or implementation details.

```typescript
// NON-CONFORMING: Tests internal class names and mocks child component away
expect(container.querySelector(".submit-btn")?.className).toContain(
  "is-loading",
);

// CONFORMING: Verifies accessible role, live state, and recovery message
await user.click(screen.getByRole("button", { name: "Create project" }));
expect(await screen.findByRole("alert")).toHaveTextContent(
  "Project name already exists",
);
```

## Boundary mocking and failure coverage

- Intercept HTTP traffic at the network boundary (e.g., MSW or Playwright route interception) instead of mocking internal hooks or fetch helpers—ensure mocked responses match real API DTO schemas.
- Cover every critical UI state: initial loading/skeleton, empty state, validation error with preserved input, server error + retry recovery, and duplicate-submit prevention.
- Verify keyboard-only navigation (`Tab`, `Enter`, `Escape`) and focus restoration for dialogs, drawers, menus, and forms.
- Never use arbitrary fixed `sleep`/`waitForTimeout` delays; await deterministic DOM/network state assertions.

## Governing Principles

- [Single Responsibility Principle](../../../principles/single-responsibility.md) — Test each component or user journey through its public rendered contract rather than asserting internal hook/state mechanics.
- [Dependency Inversion Principle](../../../principles/dependency-inversion.md) — Mock external HTTP responses at the network boundary (MSW/route interceptors) instead of patching internal application modules.
- [Liskov Substitution Principle](../../../principles/liskov-substitution.md) — Keep network test fixtures faithful to production API DTO schemas and error envelopes.

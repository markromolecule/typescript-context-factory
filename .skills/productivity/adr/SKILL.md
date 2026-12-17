---
name: adr
description: Analyze and record a durable architecture decision under docs/adr/ using the 1-3-1 rule, repository evidence, and explicit tradeoffs, then sync a 1-line link back into CONTEXT.md and CONTEXT-MAP.md (/adr, [ADR]).
compatibility: Requires .templates/ADR.md and .rules/global/1-3-1-rule.md
---

# Architecture Decision Record (ADR)

Analyze a material architectural choice using the [1-3-1 Decision Framework](../../../.rules/global/1-3-1-rule.md) and record a durable, compact decision under `docs/adr/` that feeds back into [`context`](../context/SKILL.md).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (tradeoff evaluation, principles/rules alignment, verification criteria).
- **Specialist Consultants (lazy-loaded only if touched):** `db-agent` (persistence/schema), `devops-agent` (deployment/infra), `ui-ux-agent` (frontend/UX architecture).

## When to Invoke

- **Directly:** `/adr <topic>` or `[ADR]`.
- **Triggered by Skills:** Invoked by [`context`](../context/SKILL.md) or [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) whenever a hard-to-reverse boundary, data model, contract, or dependency choice arises.
- **Skip ADR for:** Routine edits, local refactors, or obvious choices already mandated by [`.rules/typescript/`](../../../.rules/typescript/).

## Procedure

### 1. Check Existing Decisions & Evidence

- Scan `docs/adr/` and `docs/context/CONTEXT-MAP.md` to check prior accepted decisions and determine the next sequential ID (`ADR-NNNN`).
- Inspect the relevant codebase paths, [`.principles/`](../../../.principles/), and [`.rules/typescript/`](../../../.rules/typescript/)—separate verified facts from assumptions.

### 2. Run the 1-3-1 Comparison

- Follow [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md):
  - **1 Problem:** Define the decision boundary, constraints, and success condition.
  - **3 Options:** Compare three materially distinct, viable approaches (no strawman options).
  - **1 Recommendation:** Choose one option justified by constraints, KISS, maintenance cost, and reversibility.

### 3. Write the ADR (`docs/adr/ADR-NNNN-<slug>.md`)

- Scaffold from [`.templates/ADR.md`](../../../.templates/ADR.md) (target ≤ 80 lines).
- Set `status: proposed` until the user approves, then update to `accepted`. If replacing an earlier ADR, mark the old ADR `superseded` with a link to the new one.
- Link `featureContext` back to `docs/context/<feature>-<date>/CONTEXT.md` when triggered from a feature context.

### 4. Sync Back to `context` (Anti-Bloat Handoff)

- Add a single **1-line link row** to `docs/context/CONTEXT-MAP.md` (`## Architecture Decision Records`) and to the feature's `CONTEXT.md` (`## 6. Linked Decisions`).
- Never paste ADR tables or rationale into `CONTEXT.md` or `CONTEXT-MAP.md`.
- Hand control back to [`context`](../context/SKILL.md) (or [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) if grilling is still in progress).

## Quality Gates

- Follows 1-3-1 with three genuinely viable options grounded in repo evidence.
- Stays compact (≤ 80 lines) with explicit migration impact and verification criteria for `plan`/`test`.
- Both `CONTEXT-MAP.md` and the originating `CONTEXT.md` link to the new ADR without duplicating its content.

---
name: adr
description: Analyze and record a durable architecture decision under docs/adr/ using the 1-3-1 rule, repository evidence, explicit tradeoffs, and user approval before syncing a 1-line link back into CONTEXT.md and CONTEXT-MAP.md (/adr, [ADR]).
compatibility: Requires .templates/ADR.md and .rules/global/1-3-1-rule.md
---

# Architecture Decision Record (ADR)

Analyze a material architectural choice using the [1-3-1 Decision Framework](../../../.rules/global/1-3-1-rule.md) and record a durable, compact decision under `docs/adr/` that feeds back into [`context`](../context/SKILL.md).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (tradeoff evaluation, principles/rules alignment, verification criteria).
- **Collaborator:** [`pm-agent`](../../../.agents/pm-agent/AGENT.md) (product/scope tradeoff alignment and syncing accepted ADR links into `CONTEXT.md` and `CONTEXT-MAP.md`).
- **Specialist Consultants (lazy-loaded only if touched):** [`db-agent`](../../../.agents/db-agent/AGENT.md) (persistence/schema/Prisma-Kysely), [`devops-agent`](../../../.agents/devops-agent/AGENT.md) (deployment/CI/infra), [`ui-ux-agent`](../../../.agents/ui-ux-agent/AGENT.md) (frontend/UX architecture).

## When to Invoke

- **Directly:** `/adr <topic>` or `[ADR]`.
- **Triggered by Skills:** Invoked by [`context`](../context/SKILL.md) or [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) whenever a hard-to-reverse boundary, data model, contract, or dependency choice arises.
- **Skip ADR for:** Routine edits, local refactors, or obvious choices already mandated by [`.rules/typescript/`](../../../.rules/typescript/).

## Mandatory Approval Gate (Never Auto-Accept)

- Write every new ADR with `status: proposed`, present the 1-3-1 comparison and recommendation to the user, and **STOP your turn to wait for explicit user approval**.
- Only change `status: proposed` → `status: accepted` after the user confirms the chosen option.

## Procedure

### 1. Check Existing Decisions & Evidence

- Scan `docs/adr/` and `docs/context/CONTEXT-MAP.md` to check prior accepted decisions and determine the next sequential ID (`ADR-NNNN`).
- Inspect the relevant codebase paths, [`.principles/`](../../../.principles/), and [`.rules/typescript/`](../../../.rules/typescript/)—separate verified facts from assumptions.

### 2. Run the 1-3-1 Comparison

- Follow [`.rules/global/1-3-1-rule.md`](../../../.rules/global/1-3-1-rule.md):
  - **1 Problem:** Define the decision boundary, constraints, and success condition.
  - **3 Options:** Compare three materially distinct, viable approaches (no strawman options).
  - **1 Recommendation:** Choose one option justified by constraints, KISS, maintenance cost, and reversibility.

### 3. Write Proposed ADR & Pause for User Approval (`⏸`)

- Scaffold from [`.templates/ADR.md`](../../../.templates/ADR.md) (target ≤ 80 lines) with `status: proposed`.
- Link `featureContext` back to `docs/context/<feature>-<date>/CONTEXT.md` when triggered from a feature context.
- Present the 1-3-1 options and recommendation to the user and **wait for explicit approval** before marking `status: accepted` (or marking a replaced ADR `superseded` with a link to the new one).

### 4. Sync Accepted Decision Back to `context` (Anti-Bloat Handoff)

- Add or update a single **1-line link row** in `docs/context/CONTEXT-MAP.md` (`## Architecture Decision Records`) and in the feature's `CONTEXT.md` (`## 6. Linked Decisions`).
- Never paste ADR tables or rationale into `CONTEXT.md` or `CONTEXT-MAP.md`.
- Hand control back to [`context`](../context/SKILL.md) (or [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) if grilling is still in progress).

## Quality Gates

- Follows 1-3-1 with three genuinely viable options grounded in repo evidence.
- Stays compact (≤ 80 lines) with explicit migration impact and verification criteria for `plan`/`test`.
- Explicitly approved by the user (`status: accepted`) before `context` reaches `ready`.
- Both `CONTEXT-MAP.md` and the originating `CONTEXT.md` link to the ADR without duplicating its content.

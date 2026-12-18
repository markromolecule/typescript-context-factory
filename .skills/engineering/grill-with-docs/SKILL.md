---
name: grill-with-docs
description: Relentlessly interview the user on a feature's CONTEXT.md with mandatory stop-and-wait Q&A turns to resolve ambiguities, sharpen boundaries, create minimal supporting docs (glossary), and trigger adr for architectural forks (/grill-with-docs, [GRILL]).
compatibility: Requires .templates/GLOSSARY.md
---

# Grill with Docs

Sharpen a feature's `CONTEXT.md` through a focused, interactive design interview, updating durable docs as decisions land and routing material architectural choices to [`adr`](../../productivity/adr/SKILL.md).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (design interrogation, edge cases, boundaries, rules/principles alignment).
- **Collaborator:** [`pm-agent`](../../../.agents/pm-agent/AGENT.md) (scope, non-goals, and user-value arbitration).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../.agents/ui-ux-agent/AGENT.md) (UI/UX & design systems), [`db-agent`](../../../.agents/db-agent/AGENT.md) (schema/Prisma/Kysely/indexes), [`devops-agent`](../../../.agents/devops-agent/AGENT.md) (CI/CD, deploys, observability).

## Inputs & Outputs

- **Reads:** `docs/context/CONTEXT-MAP.md` and `docs/context/<feature>-<date>/CONTEXT.md` (if missing, invoke [`context`](../../productivity/context/SKILL.md) first to scaffold them).
- **Updates:** `docs/context/<feature>-<date>/CONTEXT.md` (`status: grilling`, sharpened decisions, scenarios, evidence, pruned unknowns, and `grill_status: completed` once resolved).
- **Creates (only when needed):**
  - `docs/context/<feature>-<date>/docs/glossary.md` — only if domain terms are ambiguous or overloaded.
  - `docs/adr/ADR-NNNN-<slug>.md` — delegated to [`adr`](../../productivity/adr/SKILL.md) for material architectural forks.

## Mandatory Stop-and-Wait Rule

- **Never answer your own questions or fabricate user choices.** After asking a branch's questions (1–3 at a time), **STOP your turn and wait for the user's reply** before moving to the next branch, accepting an ADR, or advancing to `context` Ready Gate.
- **Zero silent skips:** Even when defaults seem obvious, confirm material scope, boundary, or tradeoff assumptions with the user before setting `grill_status: completed`.

## Procedure

### 1. Ground Before Asking

- Read `CONTEXT-MAP.md` and `CONTEXT.md`; set `status: grilling`.
- Check the codebase for any open unknown that can be verified directly—never ask the user questions the repo already answers.
- Rank remaining decision branches by blast radius (scope/actors → data/contracts → failure/recovery → edge cases).

### 2. Interview One Branch at a Time (`⏸` Stop & Wait)

- Walk down each unresolved branch relentlessly until every shared assumption is explicit.
- Ask concise, concrete questions (1–3 at a time), provide your recommended answer when a clear default exists, and **end your turn to wait for user answers**.
- Stress-test against governing [`.principles/`](../../../.principles/) and [`.rules/typescript/`](../../../.rules/typescript/) boundaries (ownership, dependency direction, KISS, error handling).

### 3. Trigger `adr` on Architectural Forks (`⏸` Stop for Approval)

- When a branch reveals a material, hard-to-reverse technical choice (storage model, API contract, auth boundary, state ownership, library/pattern selection), invoke [`adr`](../../productivity/adr/SKILL.md) to run a 1-3-1 comparison, write `docs/adr/ADR-NNNN-<slug>.md` (`status: proposed`), and pause for user approval.

### 4. Write Sharpened Docs as Decisions Land

- Immediately record each user-confirmed decision into `CONTEXT.md` (Scope, Actors, Scenarios, Evidence, or Linked ADRs).
- Add a term to `docs/context/<feature>-<date>/docs/glossary.md` (from [`.templates/GLOSSARY.md`](../../../.templates/GLOSSARY.md)) only when a domain concept could be misread by `plan` or engineers.

### 5. Prune, Mark `grill_status: completed` & Hand Back to `context`

- Remove resolved rows from `Open Unknowns`; **never** dump raw interview Q&A logs into `CONTEXT.md`.
- Once zero blocking unknowns or conflicts remain, set `grill_status: completed` in `CONTEXT.md` and hand back to [`context`](../../productivity/context/SKILL.md) to run the Ready Gate confirmation before `plan`.

## Anti-Bloat Rules

- Keep every written entry to crisp bullets or table rows—no narrative transcripts.
- Do not create `docs/glossary.md` or extra files inside `docs/` unless they eliminate real ambiguity.
- Do not duplicate ADR content inside `CONTEXT.md`; link the ADR in 1 line.

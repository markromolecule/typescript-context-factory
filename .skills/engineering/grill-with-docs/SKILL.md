---
name: grill-with-docs
description: Relentlessly interview the user on a feature's CONTEXT.md to resolve ambiguities, sharpen boundaries, create minimal supporting docs (glossary), and trigger adr for architectural forks (/grill-with-docs, [GRILL]).
compatibility: Requires .templates/GLOSSARY.md
---

# Grill with Docs

Sharpen a feature's `CONTEXT.md` through a focused, relentless design interview, updating durable docs as decisions land and routing material architectural choices to [`adr`](../../productivity/adr/SKILL.md).

## Agent Role Ownership

- **Primary Owner:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (design interrogation, edge cases, boundaries, rules/principles alignment).
- **Collaborator:** [`pm-agent`](../../../.agents/pm-agent/AGENT.md) (scope, non-goals, and user-value arbitration).
- **Specialist Consultants (lazy-loaded only if touched):** `ui-ux-agent` (UI/UX & design systems), `db-agent` (schema/indexes), `devops-agent` (infra/deploy).

## Inputs & Outputs

- **Reads:** `docs/context/CONTEXT-MAP.md` and `docs/context/<feature>-<date>/CONTEXT.md` (if missing, invoke [`context`](../../productivity/context/SKILL.md) first to scaffold them).
- **Updates:** `docs/context/<feature>-<date>/CONTEXT.md` (sharpened decisions, scenarios, evidence, pruned unknowns).
- **Creates (only when needed):**
  - `docs/context/<feature>-<date>/docs/glossary.md` — only if domain terms are ambiguous or overloaded.
  - `docs/adr/ADR-NNNN-<slug>.md` — delegated to [`adr`](../../productivity/adr/SKILL.md) for material architectural forks.

## Procedure

### 1. Ground Before Asking

- Read `CONTEXT-MAP.md` and `CONTEXT.md`; set `status: grilling`.
- Check the codebase for any open unknown that can be verified directly—never ask the user questions the repo already answers.
- Identify remaining decision branches ranked by blast radius (scope/actors → data/contracts → failure/recovery → edge cases).

### 2. Interview One Branch at a Time

- Walk down each unresolved branch relentlessly until every shared assumption is explicit.
- Ask concise, concrete questions (1–3 at a time) and provide your recommended answer when a clear default exists.
- Stress-test against governing [`.principles/`](../../../.principles/) and [`.rules/typescript/`](../../../.rules/typescript/) boundaries (ownership, dependency direction, KISS, error handling).

### 3. Trigger `adr` on Architectural Forks

- When a branch reveals a material, hard-to-reverse technical choice (storage model, API contract, auth boundary, state ownership, library/pattern selection), invoke [`adr`](../../productivity/adr/SKILL.md) to run a 1-3-1 comparison and record `docs/adr/ADR-NNNN-<slug>.md`.

### 4. Write Sharpened Docs as Decisions Land

- Immediately record each confirmed decision into `CONTEXT.md` (Scope, Actors, Scenarios, Evidence, or Linked ADRs).
- Add a term to `docs/context/<feature>-<date>/docs/glossary.md` (from [`.templates/GLOSSARY.md`](../../../.templates/GLOSSARY.md)) only when a domain concept could be misread by `plan` or engineers.

### 5. Prune & Hand Back to `context`

- Remove resolved rows from `Open Unknowns`; **never** dump raw interview Q&A logs into `CONTEXT.md`.
- Once no blocking unknown or conflict remains, hand back to [`context`](../../productivity/context/SKILL.md) to run the Ready Gate and release the brief for `plan`.

## Anti-Bloat Rules

- Keep every written entry to crisp bullets or table rows—no narrative transcripts.
- Do not create `docs/glossary.md` or extra files inside `docs/` unless they eliminate real ambiguity.
- Do not duplicate ADR content inside `CONTEXT.md`; link the ADR in 1 line.

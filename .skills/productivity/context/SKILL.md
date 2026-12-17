---
name: context
description: Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by coordinating grill-with-docs and adr before plan handoff (/context, [CONTEXT]).
compatibility: Requires .templates/CONTEXT-MAP.md and .templates/CONTEXT.md
---

# Context Before Planning

Establish a single, token-efficient source of truth for a feature and drive the end-to-end documentation workflow (`context → grill-with-docs → adr → plan`) defined in [`references/handoff.md`](./references/handoff.md).

## Agent Role Ownership

- **Primary Owner:** [`pm-agent`](../../../.agents/pm-agent/AGENT.md) (requirements, actors, scope, non-goals, ready gate).
- **Collaborator:** [`architect-agent`](../../../.agents/architect-agent/AGENT.md) (invoked via `grill-with-docs` and `adr` for technical boundaries and tradeoffs).
- **Specialist Consultants (lazy-loaded only if touched):** `ui-ux-agent` (UI/UX & design systems), `db-agent` (schema/queries), `devops-agent` (infra/CI).

## Output Layout

```text
docs/
├── context/
│   ├── CONTEXT-MAP.md                 # Global pointer index (≤ 60 lines)
│   └── <feature>-<date>/
│       ├── CONTEXT.md                 # Lean feature brief for plan (≤ 120 lines)
│       └── docs/                      # Optional (e.g., glossary.md — create only if needed)
└── adr/
    └── ADR-NNNN-<slug>.md             # Created by adr skill for material tradeoffs
```

## Procedure

### 1. Scaffold & Ground (`status: draft`)

- Inspect only the codebase files relevant to the request; record facts as `path:line` pointers (never paste file contents).
- Create or update `docs/context/CONTEXT-MAP.md` using [`.templates/CONTEXT-MAP.md`](../../../.templates/CONTEXT-MAP.md).
- Create `docs/context/<feature>-<date>/CONTEXT.md` using [`.templates/CONTEXT.md`](../../../.templates/CONTEXT.md) with initial goal, actors, scope, non-goals, evidence links, and open unknowns.

### 2. Trigger `grill-with-docs` (`status: grilling`)

- Hand off `CONTEXT.md` and `CONTEXT-MAP.md` to [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) whenever unknowns, edge cases, or design ambiguities remain.
- Let `grill-with-docs` sharpen requirements directly in `CONTEXT.md` and write supporting `docs/` (such as `glossary.md`) only when terms are ambiguous.

### 3. Trigger `adr` for Architectural Forks

- Whenever grounding or grilling uncovers a material architectural choice (data model, API contract, state architecture, external dependency, or hard-to-reverse boundary), invoke [`adr`](../adr/SKILL.md) to produce `docs/adr/ADR-NNNN-<slug>.md`.

### 4. Sync & Prune (Anti-Bloat Pass)

- Ensure every accepted ADR is linked via a **1-line row** in both `CONTEXT.md` and `CONTEXT-MAP.md`—never copy ADR rationale into `CONTEXT.md`.
- Delete resolved Q&A transcripts and superseded notes from `CONTEXT.md`; keep only final decisions, constraints, and links.

### 5. Ready Gate & Jump to `plan` (`status: ready`)

- Audit `CONTEXT.md` against [`references/discovery-readiness.md`](./references/discovery-readiness.md).
- Obtain explicit user confirmation of the summarized goal, scope, non-goals, and key decisions, then set `status: ready`.
- Jump to [`plan`](../plan/SKILL.md) using the pointer-only handoff payload in [`references/handoff.md`](./references/handoff.md) so `plan` branches out and outputs the phased plan under `docs/tasks/<task#>-<feature>-<date>/` for user approval.

## Anti-Bloat & Token-Efficiency Rules

- **Link, never duplicate:** Reference `path:line`, `.rules/`, `.principles/`, and `docs/adr/` by link—never copy full files, manuals, or ADR bodies.
- **Hard budgets:** `CONTEXT-MAP.md` ≤ 60 lines; `CONTEXT.md` ≤ 120 lines; create `docs/` files only when genuinely needed.
- **No implementation plans:** Keep `CONTEXT.md` focused on _what_, _why_, and _boundaries_; leave task breakdown and file-by-file execution steps to `plan`.

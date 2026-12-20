---
name: context
description: Turn an ambiguous feature or change request into lean, verified documentation (CONTEXT-MAP.md, CONTEXT.md, and linked ADRs) by enforcing mandatory grill-with-docs interrogation and user-approved adr decisions before plan handoff (/context, [CONTEXT]).
compatibility: Requires templates/CONTEXT-MAP.md and templates/CONTEXT.md
---

# Context Before Planning

Establish a single, token-efficient source of truth for a feature and drive the interactive documentation workflow (`context → grill-with-docs → adr → context (ready) → plan`) defined in [`references/handoff.md`](./references/handoff.md).

## Agent Role Ownership

- **Primary Owner:** [`pm-agent`](../../../agents/pm-agent/AGENT.md) (requirements, actors, scope, non-goals, ready gate).
- **Collaborator:** [`architect-agent`](../../../agents/architect-agent/AGENT.md) (invoked via `grill-with-docs` and `adr` for technical boundaries and tradeoffs).
- **Specialist Consultants (lazy-loaded only if touched):** [`ui-ux-agent`](../../../agents/ui-ux-agent/AGENT.md) (UI/UX & design systems), [`db-agent`](../../../agents/db-agent/AGENT.md) (schema/Prisma/Kysely queries), [`devops-agent`](../../../agents/devops-agent/AGENT.md) (CI/CD, env/secrets, deploys).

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

## Mandatory Pre-Requisite Gate (Never Skip User Interrogation)

- **Always run `grill-with-docs` by default** after scaffolding `CONTEXT.md`. Never self-answer open unknowns, assume user preferences, or race straight from `draft` to `plan` in a single turn.
- **Explicit user opt-out only (Fast Path):** Skip `grill-with-docs` **only** when the user explicitly opts out (e.g., "skip grill / fast path") **and** zero blocking unknowns or architectural forks exist; record `grill_status: user-opted-out` and still pause at Step 5 for user confirmation.

## Procedure

### 1. Detect Mode (New vs. Amend) & Ground (`status: draft`, `grill_status: pending`)

- Check `git symbolic-ref --quiet --short HEAD` and `docs/context/CONTEXT-MAP.md`:
  - **Amend Mode (default on active unmerged task branch):** When `HEAD` matches an unmerged `<type>/<NNN>-<slug>` branch in `CONTEXT-MAP.md` (or the user references an active feature/plan), announce `Amending active context on <branch>` and update the existing `docs/context/<feature>-<date>/CONTEXT.md` in place (re-opening `status: grilling`, `grill_status: pending` for the delta only). Let the user override with _"new feature"_ if they want a separate branch off the base branch.
  - **New Mode:** When on a base branch (`main`/`master`/`develop`), or on explicit user override, create a new `docs/context/<feature>-<date>/CONTEXT.md` from [`templates/CONTEXT.md`](../../../templates/CONTEXT.md) and register it in `docs/context/CONTEXT-MAP.md` ([`templates/CONTEXT-MAP.md`](../../../templates/CONTEXT-MAP.md)). If `HEAD` is an already-merged feature branch, note that `plan` must branch from fresh `origin/main` rather than nesting.
- Inspect only codebase files relevant to the request; record facts as `path:line` pointers (never paste file contents). Include initial goal, actors, scope, non-goals, evidence links, open unknowns, and `grill_status: pending`.

### 2. Trigger `grill-with-docs` (`status: grilling` — Mandatory Default)

- Hand off `CONTEXT.md` and `CONTEXT-MAP.md` to [`grill-with-docs`](../../engineering/grill-with-docs/SKILL.md) to interrogate the user one decision branch at a time (1–3 questions per turn, stopping to wait for user replies).
- Let `grill-with-docs` record confirmed decisions in `CONTEXT.md`, create `docs/glossary.md` only when terms are ambiguous, and set `grill_status: completed` once no blocking unknowns remain.

### 3. Trigger `adr` for Architectural Forks (`status: proposed` → User Approval)

- Whenever grounding or grilling uncovers a material architectural fork (data model, API contract, state architecture, external dependency, or hard-to-reverse boundary), invoke [`adr`](../adr/SKILL.md) to write `docs/adr/ADR-NNNN-<slug>.md` (`status: proposed`).
- **Stop and wait** for explicit user approval to move each ADR to `status: accepted` before proceeding to Step 5.

### 4. Sync & Prune (Anti-Bloat Pass)

- Ensure every accepted ADR is linked via a **1-line row** in both `CONTEXT.md` and `CONTEXT-MAP.md`—never copy ADR rationale into `CONTEXT.md`.
- Delete resolved Q&A transcripts and superseded notes from `CONTEXT.md`; keep only final decisions, constraints, and links.

### 5. Ready Gate & Jump to `plan` (`status: ready` — Stop & Confirm)

- Audit `CONTEXT.md` against [`references/discovery-readiness.md`](./references/discovery-readiness.md) and verify `grill_status` is `completed` (or `user-opted-out`) with zero unapproved ADRs.
- **Stop and present** the concise goal, scope, non-goals, and key decisions for explicit user confirmation. When grilling ends with **zero** ADR forks needed, present this confirmation immediately in the final grill summary so the user can confirm scope and `status: ready` in one turn rather than back-to-back pauses. Only after confirmation, set `status: ready` and jump to [`plan`](../plan/SKILL.md) using [`references/handoff.md`](./references/handoff.md).

## Anti-Bloat & Token-Efficiency Rules

- **Link, never duplicate:** Reference `path:line`, `rules/`, `principles/`, and `docs/adr/` by link—never copy full files, manuals, or ADR bodies.
- **Hard budgets:** `CONTEXT-MAP.md` ≤ 60 lines; `CONTEXT.md` ≤ 120 lines; create `docs/` files only when genuinely needed.
- **No implementation plans:** Keep `CONTEXT.md` focused on _what_, _why_, and _boundaries_; leave task breakdown and file-by-file execution steps to `plan`.

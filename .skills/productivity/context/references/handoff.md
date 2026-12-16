# Context Workflow & Handoff Contract

`context` is the **primary orchestrator and single source of truth** for the pre-execution workflow:

```text
context (draft) ──► grill-with-docs (grilling) ──► adr (if fork) ──► context (ready) ──► plan (tasks)
```

When the user invokes `context`, run the workflow end-to-end by jumping across skills automatically until `plan` outputs the structured task breakdown for user approval.

## Stage Transitions & Documentation Outputs

| Stage       | Skill & Owner                                                                          | Trigger to Jump                                           | Reads (Pointers Only)                                              | Documentation Output                                                                                   |
| ----------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| 1. Scaffold | [`context`](../SKILL.md) (`pm-agent`)                                                  | User requests a feature or change                         | Relevant repo `path:line`                                          | `docs/context/CONTEXT-MAP.md`, `docs/context/<feature>-<date>/CONTEXT.md` (`status: draft`)            |
| 2. Sharpen  | [`grill-with-docs`](../../../engineering/grill-with-docs/SKILL.md) (`architect-agent`) | Any open unknown, edge case, or ambiguity in `CONTEXT.md` | `CONTEXT-MAP.md`, `CONTEXT.md`                                     | Sharpened `CONTEXT.md` (`status: grilling`), optional `docs/context/<feature>-<date>/docs/glossary.md` |
| 3. Decide   | [`adr`](../../adr/SKILL.md) (`architect-agent`)                                        | Material architectural fork found during stage 1 or 2     | `CONTEXT.md`, `docs/adr/`, `.rules/global/1-3-1-rule.md`           | `docs/adr/ADR-NNNN-<slug>.md` + 1-line link synced to `CONTEXT.md` & `CONTEXT-MAP.md`                  |
| 4. Gate     | [`context`](../SKILL.md) (`pm-agent`)                                                  | Grilling finished and all ADRs accepted                   | `CONTEXT.md`, [`discovery-readiness.md`](./discovery-readiness.md) | Pruned `CONTEXT.md` (`status: ready`) + user confirmation                                              |
| 5. Plan     | [`plan`](../../plan/SKILL.md) (`architect-agent`)                                      | `CONTEXT.md` reaches `status: ready`                      | `CONTEXT-MAP.md`, `CONTEXT.md`, linked ADRs on demand              | Isolated task branch + `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md`, `01-<desc>.md`, ...)         |

## Fast Path vs. Full Path

- **Full path** (ambiguous scope, risky boundaries, or architectural fork): `context → grill-with-docs → adr → context (ready) → plan`
- **Fast path** (small, unambiguous change with 0 blocking unknowns and no architectural fork): `context (draft → ready) → plan` (skip `grill-with-docs`, `adr`, and `glossary.md`).

## Handoff Rules (Preventing Drift & Context Bloat)

1. **`context` owns state:** Every jump returns state to `CONTEXT.md` and `CONTEXT-MAP.md` so downstream skills never chase scattered chat history.
2. **Pass pointers, not prose:** Pass only file paths (`CONTEXT-MAP.md`, `CONTEXT.md`, linked `ADR-NNNN` paths, optional `glossary.md`) between skills.
3. **Skip empty stages:** If no architectural fork exists, skip `adr`. If no domain term is ambiguous, skip `glossary.md`.
4. **Never leak raw Q&A:** Prune resolved grill discussions from `CONTEXT.md` before jumping to `plan`.
5. **Re-sync on change:** If `plan` uncovers a missing requirement or new architectural fork, jump back to `context` / `adr`, update `CONTEXT.md`, and then resume `plan`.

## Handoff Payload to `plan`

Pass this minimal handoff block when jumping from `context` (`status: ready`) to `plan`:

```markdown
- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Source of Truth:** `docs/context/<feature>-<date>/CONTEXT.md` (`status: ready`)
- **Accepted ADRs:** `docs/adr/ADR-NNNN-<slug>.md` (or `none`)
- **Supporting Docs:** `docs/context/<feature>-<date>/docs/glossary.md` (only if created)
```

`plan` must read `CONTEXT.md` first and open linked ADRs/glossary **only** when planning an affected unit.

## Required `plan` Output (Structured Phases for the User)

The workflow concludes when [`plan`](../../plan/SKILL.md) creates the task branch, writes `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md` + `01-<desc>.md`, `02-<desc>.md`, ...), and presents a clear structured summary to the user:

1. **Branch & Traceability:** Task branch name (`<type>/<task#>-<feature-slug>`), task folder path, and links to `CONTEXT.md` and accepted `ADR-NNNN`s (no copied spec text).
2. **Structured Phase Table:**

   | Phase | File           | Goal              | Depends On | Verification                 |
   | ----- | -------------- | ----------------- | ---------- | ---------------------------- |
   | `01`  | `01-<desc>.md` | `<phase outcome>` | `—`        | `<exact test/check command>` |

3. **Per-Phase Execution Contract (in each `01-<desc>.md`, `02-<desc>.md`, ...):**
   - **Objective & Prerequisites:** Single clear outcome, prerequisite phase, and `task_branch` guard.
   - **Scope & Files:** Explicit `In Scope` / `Out of Scope` file paths and applicable `.rules/typescript/` + `.principles/` links.
   - **Tasks & Verification:** Concrete checklist items, test cases, and runnable CLI verification commands ready for `test` / `execute`.
4. **Approval Gate:** Ask the user to approve or adjust the phased plan before `execute` starts.

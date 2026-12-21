# Context Workflow & Handoff Contract

`context` is the **primary orchestrator and single source of truth** for the end-to-end delivery workflow:

```text
Pre-Plan (Interactive ⏸):  context (draft) ──► grill-with-docs (grilling ⏸) ──► adr (proposed ⏸ → accepted) ──► context (ready ⏸) ──► plan (tasks ⏸)
Post-Plan (Autonomous):    execute (Phase 01 → N) ──► test (adversarial E2E) ──► review (rules/principles + fix) ──► ship (pr-agent: docs + PR + CI/review loop → Merge-Ready)
```

> **`⏸` = Mandatory Stop-and-Wait Turn Boundary.** Coordinate every pre-plan stage in order, **pausing and waiting for explicit user input** at every `⏸` gate. Once the user approves `TASK.md` in `plan`, hand off to [`execute`](../../execute/SKILL.md) to run Phases 01 → N, `test`, `review`, and `ship` continuously without inter-phase pauses (stopping only on circuit-breaker triggers).

## Stage Transitions & Documentation Outputs

| Stage       | Skill & Owner                                                                          | Trigger & Stop Gate                                                                                                                        | Reads (Pointers Only)                                                                                | Documentation Output                                                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Scaffold | [`context`](../SKILL.md) (`pm-agent`)                                                  | User requests a feature or change                                                                                                          | Relevant repo `path:line`                                                                            | `docs/context/CONTEXT-MAP.md`, `docs/context/<feature>-<date>/CONTEXT.md` (`status: draft`, `grill_status: pending`)                                    |
| 2. Sharpen  | [`grill-with-docs`](../../../engineering/grill-with-docs/SKILL.md) (`architect-agent`) | **Mandatory by default** (unless explicit user opt-out + 0 forks); **`⏸` stop & ask**                                                      | `CONTEXT-MAP.md`, `CONTEXT.md`                                                                       | Sharpened `CONTEXT.md` (`status: grilling`, `grill_status: completed`), optional `docs/glossary.md`                                                     |
| 3. Decide   | [`adr`](../../adr/SKILL.md) (`architect-agent`, collab: `pm-agent`)                    | Material architectural fork in stage 1 or 2; **`⏸` stop for user approval**                                                                | `CONTEXT.md`, `docs/adr/`, `rules/global/1-3-1-rule.md`                                              | `docs/adr/ADR-NNNN-<slug>.md` (`proposed` → `accepted`) + 1-line link synced to `CONTEXT.md` & `CONTEXT-MAP.md`                                         |
| 4. Gate     | [`context`](../SKILL.md) (`pm-agent`)                                                  | Grilling finished (`grill_status !== pending`) & ADRs accepted; **`⏸` confirm** (combinable with final grill summary when zero ADRs exist) | `CONTEXT.md`, [`discovery-readiness.md`](./discovery-readiness.md)                                   | Pruned `CONTEXT.md` (`status: ready`) after explicit user confirmation                                                                                  |
| 5. Plan     | [`plan`](../../plan/SKILL.md) (`architect-agent`, collab: `pm-agent`)                  | `CONTEXT.md` has `status: ready` AND `grill_status !== pending`; **`⏸` approve**                                                           | `CONTEXT-MAP.md`, `CONTEXT.md`, linked ADRs on demand                                                | Isolated task branch + `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md`, `01-<desc>.md`, ...)                                                          |
| 6. Execute  | [`execute`](../../execute/SKILL.md) (`architect-agent`)                                | User approves `TASK.md`; **autonomous Phase 01 → N** (3-attempt circuit-breaker)                                                           | `TASK.md`, current `0k-*.md`, phase's linked rules/ADRs                                              | Implemented phases marked `done` with targeted per-phase verification passing on `task_branch`                                                          |
| 7. Test     | [`test`](../../../engineering/test/SKILL.md) (`architect-agent`)                       | Auto-chained after Phase N (or standalone `/test`)                                                                                         | `git diff`, `CONTEXT.md` scenarios, `adversarial-testing.md`                                         | Targeted affected-module & adversarial E2E tests (never weaken failing assertions; fix bugs or escalate spec gaps)                                      |
| 8. Review   | [`review`](../../../engineering/review/SKILL.md) (`architect-agent`)                   | Auto-chained after `test` (or standalone `/review`)                                                                                        | `git diff <base>...HEAD`, `review-checklist.md`, `DESIGN.md`                                         | Bugs & `rules/typescript/` / `principles/` violations auto-fixed + re-tested (≤ 3 cycles)                                                               |
| 9. Ship     | [`ship`](../../ship/SKILL.md) (`pr-agent`, collab: `architect-agent`, `pm-agent`)      | Auto-chained after `review` passes (`TASK.md` approval pre-authorizes `task_branch`, PR, & ≤ 3 CI fix commits)                             | `git diff`, `TASK.md`, `CONTEXT.md`, `templates/PR.md`, `templates/FEATURE-DOC.md`, `pr-workflow.md` | Host-first API/feature docs + Conventional Commit(s) + `templates/PR.md` PR + zero-script `gh` CI/review watch & fix loop (≤ 3) → Merge-Ready stop gate |

## Default Path vs. Explicit User Opt-Out Fast Path

- **Default path (mandatory):** `context (draft) → grill-with-docs (⏸ Q&A) → adr (if fork, ⏸ approval) → context (⏸ confirm → ready) → plan (⏸ approval)`.
- **Explicit user opt-out fast path:** Permitted **only** when the user explicitly opts out (e.g., "skip grill / fast path") **and** zero blocking unknowns or architectural forks exist: record `grill_status: user-opted-out` in `CONTEXT.md`, skip `grill-with-docs`, `adr`, and `glossary.md`, **still stop for Ready Gate confirmation**, then hand off to `plan`. If a material fork exists, refuse the fast path and run `grill-with-docs` + `adr`.

## Handoff Rules (Preventing Drift, Silent Skips & Context Bloat)

1. **`context` owns state:** Every jump returns state to `CONTEXT.md` (`status`, `grill_status`) and `CONTEXT-MAP.md` so downstream skills never chase scattered chat history.
2. **Never fabricate user decisions:** Every `⏸` boundary ends the turn until the user explicitly answers or confirms.
3. **Pass pointers, not prose:** Pass only file paths (`CONTEXT-MAP.md`, `CONTEXT.md`, linked `ADR-NNNN` paths, optional `glossary.md`) between skills.
4. **Skip empty supporting docs, not grilling:** Skip `adr` when no architectural fork exists and skip `glossary.md` when no domain term is ambiguous—never silently skip `grill-with-docs`.
5. **Never leak raw Q&A:** Prune resolved grill discussions from `CONTEXT.md` before jumping to `plan`.
6. **Re-sync in place on change (Amend Mode):** When already on an unmerged `<type>/<NNN>-<slug>` branch (or when `plan`/mid-feature work uncovers a missing requirement or new fork), `/context` defaults to **Amend Mode**—updating the existing `CONTEXT.md` in place, running targeted `grill-with-docs` / `adr` on the delta, re-confirming `ready`, and handing back to `plan` in **Re-plan Mode** (reusing the same `TASK.md`, `<task#>`, and `task_branch` without creating duplicate contexts or nested branches).

## Handoff Payload to `plan`

Pass this minimal handoff block when jumping from `context` (`status: ready`, `grill_status: completed | user-opted-out`) to `plan`:

```markdown
- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Source of Truth:** `docs/context/<feature>-<date>/CONTEXT.md` (`status: ready`, `grill_status: completed | user-opted-out`)
- **Accepted ADRs:** `docs/adr/ADR-NNNN-<slug>.md` (or `none`)
- **Supporting Docs:** `docs/context/<feature>-<date>/docs/glossary.md` (only if created)
```

`plan` must read `CONTEXT.md` first, reject the handoff if `status !== ready` or `grill_status === pending`, and open linked ADRs/glossary **only** when planning an affected unit.

## Required `plan` Output (Structured Phases for the User)

The workflow concludes when [`plan`](../../plan/SKILL.md) creates the task branch, writes `docs/tasks/<task#>-<feature>-<date>/` (`TASK.md` + `01-<desc>.md`, `02-<desc>.md`, ...), and presents a clear structured summary to the user:

1. **Branch & Traceability:** Task branch name (`<type>/<task#>-<feature-slug>`), task folder path, and links to `CONTEXT.md` and accepted `ADR-NNNN`s (no copied spec text).
2. **Structured Phase Table:**

   | Phase | File           | Goal              | Depends On | Verification                 |
   | ----- | -------------- | ----------------- | ---------- | ---------------------------- |
   | `01`  | `01-<desc>.md` | `<phase outcome>` | `—`        | `<exact test/check command>` |

3. **Per-Phase Execution Contract (in each `01-<desc>.md`, `02-<desc>.md`, ...):**
   - **Objective & Prerequisites:** Single clear outcome, prerequisite phase, and `task_branch` guard.
   - **Scope & Files:** Explicit `In Scope` / `Out of Scope` file paths and applicable `rules/typescript/` + `principles/` links.
   - **Tasks & Verification:** Concrete checklist items, test cases, and runnable CLI verification commands ready for `test` / `execute`.
4. **Approval Gate (`⏸`):** Stop and ask the user to approve or adjust the phased plan. Approving `TASK.md` launches autonomous [`execute`](../../execute/SKILL.md) (`Phase 01 → N → test → review → ship`) and pre-authorizes committing, pushing to `origin/<task_branch>`, opening/updating a Conventional Commit PR via `gh` (`templates/PR.md`), and running bounded CI/review fix commits via `pr-agent` (never `main`, never force-push, never auto-merge), stopping at Merge-Ready or if a circuit-breaker triggers (3 failed fix attempts, repeated identical failure, unapproved architectural fork / product edge case, merge conflict, or branch/hygiene violation).

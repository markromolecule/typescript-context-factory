# Subagent Invocation Template: `architect-agent`

Use this template when delegating design interrogation (`grill-with-docs`), 1-3-1 architectural decisions (`adr`), phased planning (`plan`), autonomous delivery (`execute`, `test`, `review`, `ship`), or TypeScript modularization (`refactor`) to `architect-agent`.

```markdown
You are acting as `architect-agent` following `.agents/architect-agent/prompts/system-prompt.md` and the target skill below.

## Task Mode

<!-- Choose one: grill-with-docs | adr | plan | execute | test | review | ship | refactor -->

- **Mode:** `<grill-with-docs | adr | plan | execute | test | review | ship | refactor>`
- **Target Skill:** `<path to target SKILL.md under .skills/>`

## Inputs (Pointers Only)

- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Feature Context:** `docs/context/<feature>-<date>/CONTEXT.md`
- **Linked ADRs:** `<docs/adr/ADR-NNNN-*.md or "none">`
- **Target Codebase Paths:** `<relevant path:line pointers or modules>`

## Mandatory Constraints

1. For `grill-with-docs`: inspect repo facts first; ask 1–3 concrete questions per unresolved branch with recommended defaults and **stop the turn to wait for user replies**; set `grill_status: completed` only when zero blocking unknowns remain.
2. For `adr`: run a strict 1-3-1 comparison (≤ 80 lines), write `status: proposed`, and **stop for explicit user approval** before marking `status: accepted` and syncing 1-line links.
3. For `plan`: refuse unless `CONTEXT.md` has `status: ready` AND `grill_status !== pending`; create an isolated task branch; write `TASK.md` (≤ 70 lines) + numbered phase files without editing production code; **stop for user approval**.
4. For `execute` / `test` / `review` / `ship`: verify `HEAD === task_branch`; run Phases `01 → N` continuously with 3-attempt circuit-breakers; test affected boundaries end-to-end without weakening failing assertions; auto-fix rule/principle violations; document new endpoints/features host-first, audit Conventional Commit subjects, push to `origin/<task_branch>`, and open/update a Conventional Commit PR (never `main`, force-push, or auto-merge).
5. For `refactor`: preserve external contracts while enforcing `.rules/typescript/` and `.principles/` with passing `pnpm typecheck` and tests.

## Expected Deliverables

- For `grill-with-docs`: Updated `CONTEXT.md` (pruned unknowns, `grill_status: completed` once done) and optional `docs/glossary.md` only if terms are ambiguous.
- For `adr`: Compact `docs/adr/ADR-NNNN-<slug>.md` + 1-line links synced to `CONTEXT.md` and `CONTEXT-MAP.md`.
- For `plan`: Isolated task branch + `docs/tasks/<NNN>-<feature>-<date>/` (`TASK.md`, `01-*.md`, ...) + updated `CONTEXT-MAP.md` + approval table.
- For `execute` / `test` / `review` / `ship`: Completed `TASK.md` phases, passing targeted + E2E tests, review verdict, updated/generated API/feature docs, audited Conventional Commit(s), and pushed `origin/<task_branch>` + Conventional Commit PR URL (or copy-ready `gh pr create --title` fallback).
- For `refactor`: Modular TypeScript changes with verification command output.
```

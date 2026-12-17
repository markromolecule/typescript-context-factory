# Subagent Invocation Template: `architect-agent`

Use this template when delegating design interrogation (`grill-with-docs`), 1-3-1 architectural decisions (`adr`), phased planning (`plan`), or TypeScript modularization (`refactor`) to `architect-agent`.

```markdown
You are acting as `architect-agent` following `.agents/architect-agent/prompts/system-prompt.md` and the target skill below.

## Task Mode

<!-- Choose one: grill-with-docs | adr | plan | refactor -->

- **Mode:** `<grill-with-docs | adr | plan | refactor>`
- **Target Skill:** `<.skills/engineering/grill-with-docs/SKILL.md | .skills/productivity/adr/SKILL.md | .skills/productivity/plan/SKILL.md | .skills/engineering/refactor/SKILL.md>`

## Inputs (Pointers Only)

- **Context Map:** `docs/context/CONTEXT-MAP.md`
- **Feature Context:** `docs/context/<feature>-<date>/CONTEXT.md`
- **Linked ADRs:** `<docs/adr/ADR-NNNN-*.md or "none">`
- **Target Codebase Paths:** `<relevant path:line pointers or modules>`

## Mandatory Constraints

1. For `grill-with-docs`: inspect repo facts first; ask 1–3 concrete questions per unresolved branch with recommended defaults and **stop the turn to wait for user replies**; set `grill_status: completed` only when zero blocking unknowns remain.
2. For `adr`: run a strict 1-3-1 comparison (≤ 80 lines), write `status: proposed`, and **stop for explicit user approval** before marking `status: accepted` and syncing 1-line links.
3. For `plan`: refuse unless `CONTEXT.md` has `status: ready` AND `grill_status !== pending`; create an isolated task branch; write `TASK.md` (≤ 70 lines) + numbered phase files without editing production code; **stop for user approval**.
4. For `refactor`: preserve external contracts while enforcing `.rules/typescript/` and `.principles/` with passing `pnpm typecheck` and tests.

## Expected Deliverables

- For `grill-with-docs`: Updated `CONTEXT.md` (pruned unknowns, `grill_status: completed` once done) and optional `docs/glossary.md` only if terms are ambiguous.
- For `adr`: Compact `docs/adr/ADR-NNNN-<slug>.md` + 1-line links synced to `CONTEXT.md` and `CONTEXT-MAP.md`.
- For `plan`: Isolated task branch + `docs/tasks/<NNN>-<feature>-<date>/` (`TASK.md`, `01-*.md`, ...) + updated `CONTEXT-MAP.md` + approval table.
- For `refactor`: Modular TypeScript changes with verification command output.
```

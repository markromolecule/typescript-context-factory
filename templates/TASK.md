---
title: "{{title}}"
type: task
task_id: "{{task_id}}"
status: draft # draft | approved | in-progress | done
created: "{{date}}"
context_brief: "{{context_brief_path}}"
target_branch: "{{target_branch}}"
task_branch: "{{task_branch}}"
base_commit: "{{base_commit}}"
tags: [task]
---

# {{task_id}}: {{title}}

> **Token Budget:** Execution roadmap only (target ≤ 70 lines). Link `CONTEXT.md` and ADRs—never duplicate product requirements or ADR prose here.

## 1. Context & Decisions (Source of Truth)

- **Context Map:** [`CONTEXT-MAP.md`](../../context/CONTEXT-MAP.md)
- **Feature Context:** [`CONTEXT.md`]({{context_brief_path}})
- **Accepted ADRs:** {{adr_links_or_none}}
- **Governing Rules & Principles:** {{rule_and_principle_links}}

## 2. Branch Allocation

| Field         | Value               |
| ------------- | ------------------- |
| Target Branch | `{{target_branch}}` |
| Task Branch   | `{{task_branch}}`   |
| Base Commit   | `{{base_commit}}`   |

## 3. Phases

| Phase | File                             | Goal              | Depends On | Verification      | Commit | Status    |
| ----- | -------------------------------- | ----------------- | ---------- | ----------------- | ------ | --------- |
| `01`  | [`01-<desc>.md`](./01-<desc>.md) | `<phase outcome>` | `—`        | `<exact command>` | `—`    | `planned` |
| `02`  | [`02-<desc>.md`](./02-<desc>.md) | `<phase outcome>` | `01`       | `<exact command>` | `—`    | `planned` |

## 4. Risks & Blockers

- {{risk_or_none}}

## 5. Approval & Completion Gate

- [ ] Task branch created and verified (`{{task_branch}}`)
- [ ] User approved phase breakdown before `execute` starts
- [ ] All phases verified and committed atomically (`pnpm typecheck`, `pnpm format:check`, tests)
- [ ] Per-phase commits reviewed (Pre-PR Review Gate or explicit auto-ship) and ready for grouped PR into `{{target_branch}}`

---
title: "{{title}}"
type: phase
parent: "./TASK.md"
phase: "{{phase_number}}"
task_branch: "{{task_branch}}"
base_commit: "{{base_commit}}"
status: planned # planned | in-progress | done
commit: "" # optional short SHA recorded at closeout
created: "{{date}}"
tags: [task, phase]
---

# Phase {{phase_number}}: {{title}}

## Objective

- {{single_clear_outcome}}

## Prerequisites

- {{prior_phase_or_none}}
- Active branch must match `{{task_branch}}` before editing files.

## Scope & Files

- **In Scope:**
  - `{{file_path}}` — {{responsibility}}
- **Out of Scope:**
  - {{explicit_boundary}}
- **Applicable Rules & Principles:** {{links_to_rules_and_principles}}

## Tasks

- [ ] {{task_id_1}} — {{concrete_change}}
- [ ] {{task_id_2}} — {{concrete_change}}

## Verification

- **Checks:** `{{verification_commands}}`
- **Test Cases:** {{happy_path_edge_and_failure_cases}}
- **Atomic Commit:** Phase must pass checks and pre-commit hooks cleanly on its own (scoped `git add <phase-files>`, zero `--no-verify`).

## Risks & Rollback

- {{risk_and_rollback_note}}

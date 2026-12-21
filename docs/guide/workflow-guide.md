# Feature Delivery Workflow Guide

Once your skills are synced from the `.context-factory/` submodule, invoke them in your AI coding client using `/` or `$`. The workflow splits cleanly into an **interactive pre-plan discovery phase** (with explicit `⏸` user checkpoints) and an **autonomous post-plan delivery pipeline**.

> **Navigation:** [Guides Hub (`README.md`)](./README.md) · [Submodule Setup](./submodule-setup.md) · [Architecture & Relationships](./architecture-and-relationships.md) · [Maintenance](./maintenance.md)

---

## 1. End-to-End Pipeline

```text
Pre-Plan (Interactive ⏸):  /context (draft) ──► /grill-with-docs (grilling ⏸) ──► /adr (proposed ⏸ → accepted) ──► /context (ready ⏸) ──► /plan (branch + phases ⏸)
Post-Plan (Autonomous):    /execute (Phase 01 → N) ──► /test (adversarial E2E) ──► /review (rules/principles + fix) ──► /ship (pr-agent: docs + PR + CI/review loop → Merge-Ready)
```

- **Pre-Plan (`⏸` Stop-and-Wait Gates):** Every discovery decision, architecture fork (`ADR`), Ready Gate, and phased `TASK.md` pauses for your explicit confirmation so nothing gets built on unverified assumptions.
- **Post-Plan (Autonomous Execution):** Approving `TASK.md` launches continuous execution (`Phase 01 → N → test → review → ship`) on the isolated `task_branch` and pre-authorizes committing, pushing to `origin/<task_branch>`, and opening/updating a Conventional Commit PR via `gh` (never `main`, never force-push, never auto-merge).
- **Circuit-Breaker:** Autonomous execution stops and escalates **only** if a fix still fails after 3 attempts, a new unapproved architectural fork or product edge case emerges, or a branch/secrets hygiene check fails.

See the full handoff contract in [`skills/productivity/context/references/handoff.md`](../../skills/productivity/context/references/handoff.md).

---

## 2. The 6 Specialized Agents

| Agent             | Spec                                                                       | Responsibility                                                                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pm-agent`        | [`agents/pm-agent/AGENT.md`](../../agents/pm-agent/AGENT.md)               | Owns `/context` discovery, actors, scope, non-goals, Ready Gate, and doc alignment at `/ship`                                                                                  |
| `architect-agent` | [`agents/architect-agent/AGENT.md`](../../agents/architect-agent/AGENT.md) | Leads `/grill-with-docs`, `/adr`, `/plan`, `/execute`, `/test`, `/review`, and `/refactor`; collaborates with `pr-agent` on `/ship` fixes                                      |
| `pr-agent`        | [`agents/pr-agent/AGENT.md`](../../agents/pr-agent/AGENT.md)               | Owns zero-script `/ship`: `CHANGELOG.md` (`[Unreleased]`), `templates/PR.md` PRs, native `git`/`gh` CI/CD watch & fix loop (≤ 3), Merge-Ready gate, and opt-in release tagging |
| `ui-ux-agent`     | [`agents/ui-ux-agent/AGENT.md`](../../agents/ui-ux-agent/AGENT.md)         | Owns `/ui-ux`, mood-board audits, canonical source routing, interactive Design Grill, repo-root `DESIGN.md`, and anti-generic UX reviews                                       |
| `db-agent`        | [`agents/db-agent/AGENT.md`](../../agents/db-agent/AGENT.md)               | Specialist consultant for hybrid Prisma ORM + Kysely boundaries, migrations, pagination, and ESR indexes                                                                       |
| `devops-agent`    | [`agents/devops-agent/AGENT.md`](../../agents/devops-agent/AGENT.md)       | Specialist consultant for CI/CD, secrets/env hygiene, release workflows, and deploy readiness                                                                                  |

---

## 3. All 10 Skills at a Glance

### Productivity Workflow ([`skills/productivity/`](../../skills/productivity/README.md))

| Skill                                                    | When to Invoke                                                                     | Output Created in Your Host Repo                                                                                                                                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`/context`](../../skills/productivity/context/SKILL.md) | Starting any feature or non-trivial change                                         | `docs/context/CONTEXT-MAP.md` & `docs/context/<feature>-<date>/CONTEXT.md`                                                                                                                                        |
| [`/adr`](../../skills/productivity/adr/SKILL.md)         | Material architectural fork needing a 1-3-1 comparison                             | `docs/adr/ADR-NNNN-<slug>.md` (`proposed` → user approval → `accepted`)                                                                                                                                           |
| [`/plan`](../../skills/productivity/plan/SKILL.md)       | After `CONTEXT.md` is `status: ready` & `grill_status !== pending`                 | Isolated Git branch (`<type>/<NNN>-<slug>`) + `docs/tasks/<NNN>-<feature>-<date>/TASK.md` & `01-*.md`                                                                                                             |
| [`/execute`](../../skills/productivity/execute/SKILL.md) | Auto-starts upon `TASK.md` approval                                                | Completed phases `01 → N` on `task_branch` with targeted per-phase verification                                                                                                                                   |
| [`/ship`](../../skills/productivity/ship/SKILL.md)       | Auto-chains after `/review` passes (or standalone / opt-in `/ship release vX.Y.Z`) | `CHANGELOG.md` (`[Unreleased]`), host-first API/feature docs, Conventional Commit(s), `templates/PR.md` PR, zero-script `gh` CI/review watch & fix loop (≤ 3), Merge-Ready handoff, and opt-in gated release tags |

### Engineering & Craft ([`skills/engineering/`](../../skills/engineering/README.md))

| Skill                                                                   | When to Invoke                                              | Output / Guarantee                                                                                                 |
| ----------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| [`/grill-with-docs`](../../skills/engineering/grill-with-docs/SKILL.md) | Triggered automatically by `/context`                       | Stop-and-wait Q&A sharpening `CONTEXT.md` (`grill_status: completed`) + optional `glossary.md`                     |
| [`/test`](../../skills/engineering/test/SKILL.md)                       | Auto-chains after Phase N (or standalone)                   | Targeted affected-module & adversarial E2E tests (never weaken failing assertions)                                 |
| [`/review`](../../skills/engineering/review/SKILL.md)                   | Auto-chains after `/test` (or standalone)                   | Holistic diff audit for bugs, `rules/typescript/`, `principles/`, README/API docs, and `DESIGN.md` with auto-fixes |
| [`/refactor`](../../skills/engineering/refactor/SKILL.md)               | Modularizing controllers, services, DB layers, hooks, or UI | Clean, contract-preserving extraction aligned with `rules/typescript/` & `principles/`                             |
| [`/ui-ux`](../../skills/engineering/ui-ux/SKILL.md)                     | Auditing mood boards, grilling `DESIGN.md`, or reviewing UI | Canonical external UI/UX source routing + grilled repo-root `DESIGN.md` + anti-generic UX review                   |

---

## 4. Key Built-In Guardrails

- **No silent skips:** Skipping `/grill-with-docs` (`grill_status: user-opted-out`) is allowed **only** when you explicitly ask for the fast path and zero blocking unknowns or architectural forks exist.
- **Token-efficient by design:** Artifacts link instead of copy (`CONTEXT-MAP.md` ≤ 60 lines, `CONTEXT.md` ≤ 120 lines, `ADR` ≤ 80 lines, `TASK.md` ≤ 70 lines, `SKILL.md` ≤ 120 lines).
- **Dual-surface API documentation:** New/changed HTTP endpoints are documented in both OpenAPI 3.1 (Scalar/Swagger) and `docs/api/<domain>/<resource>.md` ([`rules/typescript/api/api-documentation.md`](../../rules/typescript/api/api-documentation.md)).
- **Conventional Commits & PR titles:** Both commits and PR titles are audited against [`rules/global/git-commit.md`](../../rules/global/git-commit.md) before shipping.

---

**Next Step:** See how every directory and validator connects in [Architecture & Relationships](./architecture-and-relationships.md).

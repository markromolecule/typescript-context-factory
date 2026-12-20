---
feature: <feature-slug>
date: YYYY-MM-DD
status: draft # draft | grilling | ready | shipped | archived
grill_status: pending # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: <Feature Name>

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** <1–2 sentences on the user/system pain>
- **User Value:** <who benefits and what changes>
- **Success Criteria:** <measurable outcomes>

## 2. Actors, Ownership & Boundaries

| Actor / System | Permissions / Authority         | Boundary Touched             |
| -------------- | ------------------------------- | ---------------------------- |
| `<actor>`      | `<allowed / forbidden actions>` | `<API / UI / DB / external>` |

## 3. Scope & Non-Goals

- **In Scope:**
  - `<concrete deliverable>`
- **Non-Goals (Explicitly Excluded):**
  - `<excluded item — reason>`

## 4. Key Scenarios & Recovery

| Scenario     | Trigger     | Expected Outcome | Failure / Recovery           |
| ------------ | ----------- | ---------------- | ---------------------------- |
| Primary flow | `<trigger>` | `<result>`       | `<rollback / retry / error>` |
| Edge / Abuse | `<trigger>` | `<result>`       | `<guard / rejection>`        |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL) | State (`verified` \| `assumption` \| `unknown` \| `conflict`) | Fact & Consequence |
| --------------------------- | ------------------------------------------------------------- | ------------------ |
| `<path:line>`               | `verified`                                                    | `<1-line impact>`  |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _Link 1 row per decision—do not duplicate ADR rationale here._
  - [`ADR-0001`](../../adr/ADR-0001-<slug>.md) — `<1-line decision outcome>`
- **Supporting Docs (optional, create only when needed):**
  - [`./docs/glossary.md`](./docs/glossary.md) — `<domain terms>`

## 7. Open Unknowns & Blockers

| Question     | Owner     | Blocks `ready`? | Resolution                               |
| ------------ | --------- | --------------- | ---------------------------------------- |
| `<question>` | `<owner>` | `yes` / `no`    | `<delete once moved to Decisions/Scope>` |

## 8. Ready Gate & `plan` Handoff

- [ ] Success criteria, scope, and non-goals explicitly confirmed by user (`YYYY-MM-DD`)
- [ ] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [ ] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [ ] Resolved Q&A pruned; brief is ready for `plan` handoff

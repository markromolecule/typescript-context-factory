---
feature: db-devops-agents-and-api-docs
date: 2026-12-18
status: ready # draft | grilling | ready
grill_status: completed # pending | completed | user-opted-out
owner: pm-agent
reviewers: [architect-agent]
contextMap: ../CONTEXT-MAP.md
---

# Context: DB & DevOps Agents, Hybrid Prisma/Kysely Rules & API Documentation Standard

> **Token Budget:** High-signal brief only (target ≤ 120 lines). Link to `docs/adr/`, `./docs/`, and `path:line` evidence—never paste raw transcripts, full files, or repo rules.

## 1. Goal & Measurable Success

- **Problem:** `.agents/db-agent` and `.agents/devops-agent` are empty stubs with no aligned skills or prompts; existing database rules strictly forbid Prisma Client at runtime (conflicting with the user's hybrid Prisma ORM + Kysely complex-query workflow); and no explicit backend/global rule enforces interactive API docs (Scalar/Swagger/OpenAPI) alongside organized `docs/` Markdown documentation.
- **User Value:** Developers and AI agents get complete, validator-clean `db-agent` and `devops-agent` specialists aligned to dedicated skills, database rules matching real Prisma + Kysely usage, and a scalable API documentation standard enforced across reviews and shipping.
- **Success Criteria:**
  - `db-agent` and `devops-agent` configured (`AGENT.md`, `prompts/{system-prompt,subagent-invocation}.md`), registered in `.agents/README.md`, and bidirectionally aligned with their skills.
  - Database rules updated to define clear Prisma ORM vs. Kysely boundaries with zero internal contradictions.
  - New API documentation rule enforcing OpenAPI (Scalar/Swagger) + organized `docs/` Markdown updates, wired into `review` and `ship`.
  - `pnpm validate:strict`, `pnpm typecheck`, and `pnpm format:check` pass with zero findings.

## 2. Actors, Ownership & Boundaries

| Actor / System       | Permissions / Authority                                       | Boundary Touched                                                       |
| -------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `db-agent`           | Owns database skill; advises schema, Prisma/Kysely, indexing  | `.agents/db-agent/`, `.skills/`, `.rules/typescript/database/`         |
| `devops-agent`       | Owns devops skill; advises CI/CD, containers, deploy, env/obs | `.agents/devops-agent/`, `.skills/`, `.rules/`                         |
| `architect-agent`    | Orchestrates `review` & `ship`; enforces API doc rule         | `.rules/`, `.skills/engineering/review/`, `.skills/productivity/ship/` |
| Host TypeScript Repo | Consumes rules/skills via submodule + `pnpm sync-skills`      | `docs/api/`, OpenAPI/Scalar/Swagger, Prisma/Kysely                     |

## 3. Scope & Non-Goals

- **In Scope:**
  - Configure `.agents/db-agent/` and `.agents/devops-agent/` (`AGENT.md`, `prompts/{system-prompt,subagent-invocation}.md`) and register them in `.agents/README.md`.
  - Align both agents bidirectionally to **existing** workflow skills (zero new skills):
    - `db-agent` ↔ `context`, `grill-with-docs`, `adr`, `execute`, `test`, `review`
    - `devops-agent` ↔ `context`, `grill-with-docs`, `adr`, `execute`, `review`, `ship`
  - Target `devops-agent` (inside `.agents/devops-agent/`) to GitHub Actions CI/CD, env/secrets hygiene, cloud deploys (Vercel, Railway, AWS), observability/healthchecks, and release/rollback discipline.
  - Add dedicated, straightforward `.rules/typescript/database/prisma-orm.md` and `kysely-queries.md` rules with explicit escalation boundaries, and reconcile `schema-db.md`, `data-access-via-db.md`, and `query-optimization-and-pagination.md` (single-engine transactions; `ADR-0005`).
  - Add `.rules/typescript/api/api-documentation.md` enforcing schema-derived OpenAPI 3.1 (Scalar preferred, Swagger supported) + organized `docs/api/README.md` & `docs/api/<domain>/<resource>.md`, wired into `review` and `ship` (`ADR-0006`).
- **Non-Goals (Explicitly Excluded):**
  - Creating standalone `db` or `devops` skills — rejected per KISS (both operate inside existing lifecycle skills).
  - Adding a separate global DevOps rule — DevOps guidance lives in `.agents/devops-agent/` for now.
  - Writing runtime application code, Prisma schemas, or OpenAPI servers inside `typescript-context-factory` itself.
  - Replacing `architect-agent` or `pm-agent` as primary workflow orchestrators.

## 4. Key Scenarios & Recovery

| Scenario               | Trigger                                   | Expected Outcome                                             | Failure / Recovery                                  |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------- |
| DB task (CRUD vs SQL)  | Schema, repository, or query change       | Prisma ORM for standard CRUD; Kysely for complex queries     | `review` flags wrong tool or N+1/missing `select`   |
| DevOps / CI / Infra    | Dockerfile, CI pipeline, env, deploy task | `devops-agent` + skill enforces safe, reproducible pipelines | Escalate infra/secret forks via `adr`               |
| Endpoint added/changed | New or modified HTTP/RPC route            | OpenAPI/Scalar spec + organized `docs/` Markdown updated     | `review` / `ship` blocks ship until both are synced |
| Factory validation     | `pnpm validate:strict` / `sync-skills`    | Zero schema, line-cap (≤120), link, or bi-link errors        | Fix broken cross-refs or frontmatter before commit  |

## 5. Evidence Inventory (Links Only)

| Source (`path:line` or URL)                                              | State      | Fact & Consequence                                                                                 |
| ------------------------------------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------- |
| `.agents/db-agent/AGENT.md:1`, `.agents/devops-agent/AGENT.md:1`         | `verified` | Both are empty stubs with empty `prompts/` folders; fail `agent-integrity.ts:9-12`.                |
| `scripts/lib/validators/cross-references.ts:88-144`                      | `verified` | Enforces strict bidirectional links between `AGENT.md` `skills:` and `SKILL.md` agent links.       |
| `scripts/lib/validators/skill-integrity.ts:12,118-123`                   | `verified` | Caps `SKILL.md` at `MAX_SKILL_LINES = 120` and forbids orphaned `references/*.md` files.           |
| `.rules/typescript/database/query-optimization-and-pagination.md:21-23`  | `conflict` | Forbids Prisma Client at runtime; conflicts with user's Prisma ORM (CRUD) + Kysely (complex) rule. |
| `.rules/typescript/database/schema-db.md:14`, `data-access-via-db.md:20` | `conflict` | Assumes Kysely for all runtime queries; must be reconciled with hybrid Prisma + Kysely boundary.   |
| `.skills/productivity/ship/SKILL.md:23-26`, `.templates/FEATURE-DOC.md`  | `verified` | Existing host-first doc step mentions OpenAPI/Swagger and `docs/api/<feature>.md`, no rule yet.    |
| `.rules/README.md:14-15`                                                 | `verified` | `.rules/global/` holds cross-cutting rules; `.rules/typescript/api/` holds backend API rules.      |

## 6. Linked Decisions & Supporting Docs

- **ADRs:** _1-line rows only; all approved by user (`2026-12-18`)._
  - [`ADR-0005`](../../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md) — `accepted`: Hybrid Prisma ORM (CRUD) + Kysely (complex SQL) boundary via dedicated `prisma-orm.md` & `kysely-queries.md` rules.
  - [`ADR-0006`](../../adr/ADR-0006-dual-surface-api-documentation-standard.md) — `accepted`: Dual-surface API docs rule (`.rules/typescript/api/api-documentation.md`) pairing OpenAPI/Scalar with `docs/api/<domain>/<resource>.md`.

## 7. Open Unknowns & Blockers

None.

## 8. Ready Gate & `plan` Handoff

- [x] Success criteria, scope, and non-goals explicitly confirmed by user (`2026-12-18`)
- [x] `grill-with-docs` completed (`grill_status: completed`) or explicit user opt-out recorded (`grill_status: user-opted-out` with 0 blocking unknowns/forks)
- [x] Every material architecture fork recorded via `adr`, approved by user (`status: accepted`), and linked above
- [x] Resolved Q&A pruned; brief is ready for `plan` handoff

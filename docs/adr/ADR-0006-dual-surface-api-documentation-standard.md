---
id: ADR-0006
title: Dual-Surface API Documentation Standard (OpenAPI/Scalar + Organized docs/api/)
date: 2026-12-18
status: accepted
owner: architect-agent
featureContext: ../context/db-devops-agents-and-api-docs-2026-12-18/CONTEXT.md
---

# ADR-0006: Dual-Surface API Documentation Standard (OpenAPI/Scalar + Organized `docs/api/`)

> **Token Budget:** Compact 1-3-1 record (target ≤ 80 lines). Capture the decision, tradeoffs, and verification—link to `CONTEXT.md` for feature background.

## 1. Context & Problem (Define)

- **Problem:** No rule currently enforces documenting backend HTTP/RPC endpoints during implementation or code review; only `ship/SKILL.md:23-26` checks docs at the very end. Without clear ownership between interactive specs (Scalar/Swagger) and repo Markdown docs (`docs/`), teams either omit endpoint docs or duplicate raw JSON schemas that drift from code.
- **Constraints:** Must stay scalable as endpoint counts grow across domains, avoid hand-duplicated schema drift, fit the existing `.rules/typescript/api/` schema taxonomy (`schemas/typescript-rule.schema.json`), and integrate cleanly with `review` and `ship`.
- **Success Condition:** Every new or modified endpoint ships with up-to-date interactive OpenAPI 3.1 docs (Scalar preferred, Swagger supported) AND organized domain-grouped Markdown documentation under `docs/api/`.

## 2. Options Considered (Compare — 3 Viable Approaches)

| Option                                                                          | How It Works                                                                                                                                                                                                                                                   | Pros                                                                                            | Cons / Risks                                                                          | Best When                                                             |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **A. Interactive OpenAPI / Scalar Only**                                        | Enforce OpenAPI 3.1 registration via code/Zod schemas and Scalar/Swagger UI; skip `docs/api/` Markdown                                                                                                                                                         | Zero Markdown maintenance; single schema source of truth                                        | Weak for AI coding agents reading repos offline, cross-endpoint workflows, and RBAC   | Internal-only APIs with minimal domain workflow narratives            |
| **B. Dual-Surface Backend Rule (`.rules/typescript/api/api-documentation.md`)** | OpenAPI 3.1 (Scalar/Swagger, derived from runtime validation schemas) owns schemas/status codes; `docs/api/README.md` + `docs/api/<domain>/<resource>.md` owns auth/RBAC, behavior, idempotency, error recovery & curl examples; enforced in `review` & `ship` | Interactive developer UX + scalable, git-tracked Markdown for humans & AI agents; minimal drift | Requires updating both route OpenAPI metadata and matching `docs/api/<domain>/` file  | Production TypeScript APIs consumed by humans, clients, and AI agents |
| **C. Global Markdown-Only Rule (`.rules/global/`)**                             | Mandate hand-written Markdown tables for all request/response payloads in `docs/` without requiring OpenAPI/Scalar                                                                                                                                             | Framework-agnostic; no OpenAPI library needed                                                   | High schema drift; no interactive Scalar/Swagger try-it-out or generated client types | Non-HTTP or static-doc-only repositories                              |

## 3. Decision & Rationale (Recommend)

- **Chosen Option:** **Option B — Dual-Surface Backend Rule (`.rules/typescript/api/api-documentation.md`)** paired with `review` and `ship` enforcement.
- **Why:** Splitting responsibilities eliminates drift: OpenAPI 3.1 (derived from the single runtime validation schema per `runtime-validation.md` & `dto-and-serialization.md`, rendered via Scalar or Swagger UI) owns exact payloads and status codes, while domain-grouped Markdown (`docs/api/README.md` + `docs/api/<domain>/<resource>.md`, scaffolded from `.templates/FEATURE-DOC.md`) scales cleanly across modules and remains directly readable in Git by humans and AI agents. Placing the rule under `.rules/typescript/api/` keeps `.rules/global/` language-agnostic and activates `alwaysApply: true` on route, controller, and schema files.
- **Governing Principles / Rules:** [`.principles/single-responsibility.md`](../../.principles/single-responsibility.md), [`.principles/interface-segregation.md`](../../.principles/interface-segregation.md), [`.rules/typescript/api/controllers-and-routes.md`](../../.rules/typescript/api/controllers-and-routes.md), [`.rules/typescript/api/dto-and-serialization.md`](../../.rules/typescript/api/dto-and-serialization.md).

## 4. Consequences & Migration Impact

- **Positive:** Guarantees every backend endpoint is discoverable in Scalar/Swagger AND cleanly organized in `docs/api/<domain>/<resource>.md` in the same PR/commit.
- **Tradeoffs / Follow-ups:** Add `.rules/typescript/api/api-documentation.md`, link it bidirectionally in `.principles/{single-responsibility,interface-segregation}.md`, update `.agents/architect-agent/AGENT.md` `rules:`, update `review-checklist.md` (flag undocumented endpoints as a review finding), and align `ship/SKILL.md` to reference the `docs/api/README.md` + `docs/api/<domain>/<resource>.md` layout.

## 5. Verification Criteria

- `pnpm validate:strict` passes with zero schema or cross-reference errors for `api-documentation.md` and `.principles/*.md`.
- `review-checklist.md` and `ship/SKILL.md` both enforce OpenAPI (Scalar/Swagger) + `docs/api/<domain>/<resource>.md` synchronization when endpoints change.

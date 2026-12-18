# Architecture & Component Relationships

Every folder in `typescript-context-factory` plays one clear role and is explicitly connected to its neighbors. Rather than loose documentation, the repository forms a **validated knowledge graph**.

> **Navigation:** [Guides Hub (`HOME.md`)](./HOME.md) · [Submodule Setup](./submodule-setup.md) · [Workflow Guide](./workflow-guide.md) · [Maintenance](./maintenance.md)

---

## 1. How Everything Connects

```text
                    ┌──────────────────────┐
                    │     schemas/ (7)     │  Draft 2020-12 JSON Schemas
                    └──────────┬───────────┘
                               │ validates frontmatter & fixtures
                               ▼
 ┌─────────────────┐  bi-link  ┌──────────────────────┐
 │ .principles/ (8)│◄─────────►│ .rules/ (global + TS)│
 └─────────────────┘           └──────────┬───────────┘
                                          │ enforces during review/refactor/test
                                          ▼
 ┌─────────────────┐  bi-link  ┌──────────────────────┐        ┌───────────────────┐
 │  .agents/ (5)   │◄─────────►│    .skills/ (10)     │───────►│  .templates/ (8)  │
 └────────┬────────┘           └──────────┬───────────┘ uses   └─────────┬─────────┘
          │                               │                              │ scaffolds
          │ evaluated by                  │ exported via sync-skills.ts  ▼
          ▼                               ▼                    ┌───────────────────┐
 ┌─────────────────┐           Host AI Clients                 │     docs/         │
 │   .evals/ (2)   │           (.claude/, .agents/,            │  guide/ · adr/    │
 └─────────────────┘            .cursor/, .gemini/)            │  context/ · tasks/│
                                                               └─────────┬─────────┘
                    ┌──────────────────────┐                             │
                    │  scripts/ & .github/ │◄────────────────────────────┘
                    └──────────────────────┘  validate:strict · check:staleness · CI
```

---

## 2. Directory Relationship Matrix

| Directory      | Index README                                           | Role                                                                                      | Connects Directly To                                                                                        |
| -------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `.principles/` | [`.principles/README.md`](../../.principles/README.md) | 8 canonical architecture principles (SOLID, KISS, LoD, Composition)                       | `.rules/typescript/` (bidirectional), `schemas/principles.schema.json`, `scripts/check-staleness.ts`        |
| `.rules/`      | [`.rules/README.md`](../../.rules/README.md)           | Global workflow rules + 5 TypeScript domains (`api`, `common`, `database`, `hooks`, `ui`) | `.principles/` (bidirectional), `.agents/`, `.skills/`, `schemas/{global,typescript}-rule.schema.json`      |
| `.agents/`     | [`.agents/README.md`](../../.agents/README.md)         | 5 specialized agent specs (`AGENT.md` + `prompts/`)                                       | `.skills/` (bidirectional), `.rules/`, `.evals/`, `schemas/agent.schema.json`                               |
| `.skills/`     | [`.skills/README.md`](../../.skills/README.md)         | 10 token-efficient workflow & craft skills (`productivity/`, `engineering/`)              | `.agents/` (bidirectional), `.templates/`, `.rules/`, `scripts/sync-skills.ts`, `schemas/skill.schema.json` |
| `.templates/`  | [`.templates/README.md`](../../.templates/README.md)   | 8 starter templates (`CONTEXT`, `ADR`, `TASK`, `PHASE`, `DESIGN`, `FEATURE-DOC`, etc.)    | `.skills/` (`compatibility` checks), `docs/{adr,context,tasks}/`                                            |
| `.evals/`      | [`.evals/README.md`](../../.evals/README.md)           | 2 JSON evaluation suites verifying workflow gates & autonomous delivery                   | `.skills/`, `.agents/`, `.rules/`, `schemas/eval.schema.json`                                               |
| `docs/`        | [`docs/README.md`](../README.md)                       | Developer guides (`guide/`), decisions (`adr/`), briefs (`context/`), plans (`tasks/`)    | `.templates/`, `.skills/productivity/`, `scripts/lib/validators/index-integrity.ts`                         |
| `schemas/`     | [`schemas/README.md`](../../schemas/README.md)         | 7 Draft 2020-12 JSON Schemas defining frontmatter & eval contracts                        | All Markdown/JSON context files via `scripts/lib/validators/schema-validator.ts`                            |
| `scripts/`     | [`scripts/README.md`](../../scripts/README.md)         | Zero-build Node/TS validation, staleness monitoring, and skill syncing                    | `schemas/`, `.skills/`, `.principles/`, `docs/`, `.github/workflows/`                                       |
| `.github/`     | [`.github/README.md`](../../.github/README.md)         | Push/PR CI, Conventional Commit PR checks, daily staleness cron, security & releases      | `scripts/`, `.rules/global/git-commit.md`, `devops-agent`                                                   |

---

## 3. Automated Graph Guarantees

[`scripts/validate.ts`](../../scripts/validate.ts) enforces five structural invariants on every commit and PR (`pnpm validate:strict`):

1. **Schema Compliance ([`schema-validator.ts`](../../scripts/lib/validators/schema-validator.ts)):** Every principle, rule, agent, skill, eval, and `README.md` matches its JSON Schema in [`schemas/`](../../schemas/README.md).
2. **Principle ↔ Rule Symmetry & Body Parity ([`cross-references.ts`](../../scripts/lib/validators/cross-references.ts)):** If a TypeScript rule cites a principle in `principles`, that principle must list the rule in `appliesTo` — and vice versa — and Markdown body links in `.principles/` and `.rules/` must stay in parity with frontmatter.
3. **Agent ↔ Skill & Rule Coverage ([`cross-references.ts`](../../scripts/lib/validators/cross-references.ts)):** Agents split owned/collaborator `skills` from lazy-loaded `consultedSkills` (mutually exclusive, bidirectionally linked with `SKILL.md`), and every `.rules/` file must be covered by ≥ 1 agent.
4. **Skill & Agent Integrity ([`skill-integrity.ts`](../../scripts/lib/validators/skill-integrity.ts), [`agent-integrity.ts`](../../scripts/lib/validators/agent-integrity.ts)):** Every `SKILL.md` stays ≤ 120 lines, declares valid `compatibility` paths, links all `references/`, and every agent has valid `prompts/` and relative links.
5. **README & Guide Completeness ([`index-integrity.ts`](../../scripts/lib/validators/index-integrity.ts)):** Every category hub has a `README.md`, zero broken relative links exist across all `README.md`s, `docs/guide/*.md`, and `CONTEXT-MAP.md`, and every child artifact is indexed in its parent `README.md` (with `docs/context/README.md` delegating to [`CONTEXT-MAP.md`](../context/CONTEXT-MAP.md)).

---

## 4. Key Architectural Decisions (`docs/adr/`)

For the rationale behind major design choices, see the accepted ADRs in [`docs/adr/README.md`](../adr/README.md):

- [`ADR-0001`](../adr/ADR-0001-ui-ux-design-system-architecture.md) — Modular UI/UX skill & `DESIGN.md` enforcement
- [`ADR-0002`](../adr/ADR-0002-workflow-grill-gates-and-agent-alignment.md) — Mandatory grill stop-gates & agent alignment
- [`ADR-0003`](../adr/ADR-0003-scripts-automation-and-cli-removal.md) — Zero-build native TypeScript `scripts/` & daily CI
- [`ADR-0004`](../adr/ADR-0004-autonomous-post-plan-delivery-pipeline.md) — Autonomous post-plan delivery (`execute → test → review → ship`)
- [`ADR-0005`](../adr/ADR-0005-hybrid-prisma-kysely-database-rules.md) — Hybrid Prisma ORM & Kysely database boundary
- [`ADR-0006`](../adr/ADR-0006-dual-surface-api-documentation-standard.md) — Dual-surface API documentation (OpenAPI/Scalar + `docs/api/`)
- [`ADR-0007`](../adr/ADR-0007-readme-index-graph-and-completeness-validation.md) — Dynamic README index discovery, link & completeness validation
- [`ADR-0008`](../adr/ADR-0008-deterministic-context-routing-and-graph-contracts.md) — Deterministic on-demand context routing, split `consultedSkills` schema & mechanical gates

---

**Next Step:** Learn how to maintain or contribute to the factory in the [Maintenance & Contributing Guide](./maintenance.md).

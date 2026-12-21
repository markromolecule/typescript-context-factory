---
title: Agents Index
type: index
tags: [agents, context-engineering]
---

# Agents (`agents/`)

Role-specific, single-source agent definitions (`agents/<agent-name>/AGENT.md`), validated by [`schemas/agent.schema.json`](../schemas/agent.schema.json) and [`agent-integrity.ts`](../scripts/lib/validators/agent-integrity.ts) (`ADR-0012`).

## Registered Agents

<!-- factory-index:start -->

| Entry                                                  | Summary                                                                                                                                                                                                                                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`architect-agent/AGENT.md`](architect-agent/AGENT.md) | Interrogates designs via stop-and-wait grill-with-docs interviews, records user-approved 1-3-1 ADRs, decomposes ready contexts into phased plans, and autonomously executes, tests, reviews, and hands off task branches to pr-agent under TypeScript rules and principles.     |
| [`db-agent/AGENT.md`](db-agent/AGENT.md)               | Advises on Prisma schema design and safe migrations, enforces the hybrid Prisma ORM (default CRUD) and Kysely (complex SQL) boundary, audits ESR composite indexes and cursor pagination, and verifies isolated database tests.                                                 |
| [`devops-agent/AGENT.md`](devops-agent/AGENT.md)       | Advises on GitHub Actions CI/CD pipelines, environment and secrets hygiene, cloud deployments across Vercel, Railway, and AWS, observability and healthchecks, and safe release/rollback discipline.                                                                            |
| [`pm-agent/AGENT.md`](pm-agent/AGENT.md)               | Clarifies ambiguous feature requests into lean, plan-ready CONTEXT.md and CONTEXT-MAP.md briefs, enforcing mandatory grill-with-docs Q&A, user-approved ADRs, scope clarity, and token efficiency.                                                                              |
| [`pr-agent/AGENT.md`](pr-agent/AGENT.md)               | Owns the zero-script ship workflow using native git and gh CLI—authoring standardized PRs from templates/PR.md, watching GitHub Actions CI/CD and PR reviews, executing bounded fix iterations (<= 3 cycles) and conflict-free base syncs, and stopping cleanly at Merge-Ready. |
| [`ui-ux-agent/AGENT.md`](ui-ux-agent/AGENT.md)         | Audits mood boards, consults canonical external UI/UX sources (apple-design, ui-ux-pro-max, live Apple HIG Markdown), runs the mandatory Design Grill, authors repo-root DESIGN.md, and eliminates generic UI slop.                                                             |

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Owned Skills:** [`skills/`](../skills/README.md) (bidirectional `AGENT.md` `skills`/`consultedSkills` ↔ `SKILL.md` links)
- **Governing Rules & Principles:** [`rules/`](../rules/README.md) and [`principles/`](../principles/README.md)
- **Schema & Integrity:** [`schemas/agent.schema.json`](../schemas/agent.schema.json) and [`agent-integrity.ts`](../scripts/lib/validators/agent-integrity.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)

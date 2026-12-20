---
title: Agents Index
type: index
tags: [agents, prompts, context-engineering]
---

# Agents (`agents/`)

Role-specific agent definitions organized one directory per agent, each with schema-validated metadata and dedicated system/subagent prompt files:

```text
agents/
└── <agent-name>/
    ├── AGENT.md                        # Frontmatter validated by schemas/agent.schema.json
    └── prompts/
        ├── system-prompt.md            # Core agent system instructions
        └── subagent-invocation.md      # Delegation / invocation template
```

## Registered Agents

| Agent             | Spec                                                     | Role                               | Linked Skills                                                                                |
| ----------------- | -------------------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------- |
| `architect-agent` | [`architect-agent/AGENT.md`](./architect-agent/AGENT.md) | Staff Software Architect Agent     | `context`, `grill-with-docs`, `adr`, `plan`, `execute`, `test`, `review`, `ship`, `refactor` |
| `db-agent`        | [`db-agent/AGENT.md`](./db-agent/AGENT.md)               | Database Engineering Agent         | `context`, `grill-with-docs`, `adr`, `execute`, `test`, `review`                             |
| `devops-agent`    | [`devops-agent/AGENT.md`](./devops-agent/AGENT.md)       | DevOps & Release Engineering Agent | `context`, `grill-with-docs`, `adr`, `execute`, `review`, `ship`                             |
| `pm-agent`        | [`pm-agent/AGENT.md`](./pm-agent/AGENT.md)               | Product & Context Discovery Agent  | `context`, `grill-with-docs`, `adr`, `plan`, `ship`                                          |
| `ui-ux-agent`     | [`ui-ux-agent/AGENT.md`](./ui-ux-agent/AGENT.md)         | UI/UX & Design Engineering Agent   | `ui-ux`                                                                                      |

<!-- factory-index:start -->

### Generated coverage links

- [`architect-agent/AGENT.md`](architect-agent/AGENT.md)
- [`db-agent/AGENT.md`](db-agent/AGENT.md)
- [`devops-agent/AGENT.md`](devops-agent/AGENT.md)
- [`pm-agent/AGENT.md`](pm-agent/AGENT.md)
- [`ui-ux-agent/AGENT.md`](ui-ux-agent/AGENT.md)

<!-- factory-index:end -->

## Connected To

- **Root Index:** [Repository Overview](../README.md)
- **Owned Skills:** [`skills/`](../skills/README.md) (bidirectional `AGENT.md` `skills` ↔ `SKILL.md` links enforced by [`cross-references.ts`](../scripts/lib/validators/cross-references.ts))
- **Governing Rules & Principles:** [`rules/`](../rules/README.md) and [`principles/`](../principles/README.md)
- **Schema & Integrity:** [`schemas/agent.schema.json`](../schemas/agent.schema.json) and [`agent-integrity.ts`](../scripts/lib/validators/agent-integrity.ts)
- **Evaluation Suites:** [`evals/`](../evals/README.md)

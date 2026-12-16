---
title: Agents Index
type: index
tags: [agents, prompts, context-engineering]
---

# Agents

Role-specific agent definitions organized one directory per agent:

```text
.agents/
└── <agent-name>/
    ├── AGENT.md                        # Frontmatter validated by schemas/agent.schema.json
    └── prompts/
        ├── system-prompt.md            # Core agent system instructions
        └── subagent-invocation.md      # Delegation / invocation template
```

## Registered Agents

- [`ux-agent`](./ux-agent/AGENT.md) — UX & Design System Agent

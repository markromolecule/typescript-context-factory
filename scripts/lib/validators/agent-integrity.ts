import path from "node:path";

import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringListField } from "../utils/records.ts";

export interface AgentIntegrityResult {
  readonly findings: readonly SchemaFinding[];
}

/**
 * Runs structural integrity checks on a single-source `agents/<name>/AGENT.md`
 * (ADR-0012): validates frontmatter `rules:` path existence, relative Markdown
 * links inside `AGENT.md`, and flags deprecated `prompts/` subdirectories.
 */
export async function validateAgentIntegrity(
  rootDir: string,
  agentRelPath: string,
  rawMarkdown: string,
  frontmatterData?: unknown,
): Promise<AgentIntegrityResult> {
  const findings: SchemaFinding[] = [];
  const agentDir = path.dirname(path.resolve(rootDir, agentRelPath));

  for (const rulePath of getStringListField(frontmatterData, "rules")) {
    const resolvedRule = path.resolve(rootDir, rulePath);
    if (!(await pathExists(resolvedRule))) {
      findings.push({
        instancePath: "/rules",
        message: `Referenced rule "${rulePath}" does not exist.`,
      });
    }
  }

  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(agentDir, link);
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath: "/links",
        message: `Broken link "${link}" in "${agentRelPath}" (resolved to "${toPosixRelative(rootDir, resolved)}").`,
      });
    }
  }

  const legacyPromptsDir = path.join(agentDir, "prompts");
  if (await pathExists(legacyPromptsDir)) {
    findings.push({
      instancePath: "/prompts",
      message: `Deprecated prompts directory "${toPosixRelative(rootDir, legacyPromptsDir)}" must be folded into AGENT.md (ADR-0012).`,
    });
  }

  return { findings };
}

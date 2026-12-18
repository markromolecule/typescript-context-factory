import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringListField } from "../utils/records.ts";

/** Prompt files required under `.agents/<name>/prompts/` for every registered agent. */
export const REQUIRED_AGENT_PROMPTS = [
  "system-prompt.md",
  "subagent-invocation.md",
] as const;

export interface AgentIntegrityResult {
  readonly findings: readonly SchemaFinding[];
}

/**
 * Verifies that every relative Markdown link inside `rawMarkdown` resolves
 * to an existing filesystem path relative to `sourceDir`.
 */
async function validateRelativeLinks(
  rootDir: string,
  sourceDir: string,
  sourceRepoRel: string,
  instancePath: string,
  rawMarkdown: string,
  findings: SchemaFinding[],
): Promise<void> {
  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(sourceDir, link);
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath,
        message: `Broken link "${link}" in "${sourceRepoRel}" (resolved to "${toPosixRelative(rootDir, resolved)}").`,
      });
    }
  }
}

/**
 * Checks that every required prompt file exists and is non-empty under
 * `<agentDir>/prompts/`, and verifies relative Markdown links across all
 * `.md` files inside `<agentDir>/prompts/`.
 */
async function validateAgentPrompts(
  rootDir: string,
  agentDir: string,
  findings: SchemaFinding[],
): Promise<void> {
  const promptsDir = path.join(agentDir, "prompts");
  if (!(await pathExists(promptsDir))) {
    findings.push({
      instancePath: "/prompts",
      message: `Missing required prompts directory "${toPosixRelative(rootDir, promptsDir)}".`,
    });
    return;
  }

  for (const requiredFile of REQUIRED_AGENT_PROMPTS) {
    const promptFullPath = path.join(promptsDir, requiredFile);
    const promptRepoRel = toPosixRelative(rootDir, promptFullPath);
    if (!(await pathExists(promptFullPath))) {
      findings.push({
        instancePath: `/prompts/${requiredFile}`,
        message: `Missing required agent prompt file "${promptRepoRel}".`,
      });
      continue;
    }

    const content = await readFile(promptFullPath, "utf8");
    if (content.trim().length === 0) {
      findings.push({
        instancePath: `/prompts/${requiredFile}`,
        message: `Required agent prompt file "${promptRepoRel}" must not be empty.`,
      });
    }
  }

  const entries = await readdir(promptsDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) {
      continue;
    }

    const promptFullPath = path.join(promptsDir, entry.name);
    const promptRepoRel = toPosixRelative(rootDir, promptFullPath);
    const promptRaw = await readFile(promptFullPath, "utf8");

    await validateRelativeLinks(
      rootDir,
      promptsDir,
      promptRepoRel,
      `/prompts/${entry.name}`,
      promptRaw,
      findings,
    );
  }
}

/**
 * Runs structural integrity checks on a registered `.agents/<name>/AGENT.md`:
 * relative Markdown links in `AGENT.md`, frontmatter `rules:` path existence,
 * presence and non-emptiness of required `prompts/` files, and relative
 * Markdown links inside `prompts/*.md`.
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

  await validateRelativeLinks(
    rootDir,
    agentDir,
    agentRelPath,
    "/links",
    rawMarkdown,
    findings,
  );
  await validateAgentPrompts(rootDir, agentDir, findings);

  return { findings };
}

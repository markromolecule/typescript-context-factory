import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { SchemaFinding } from "../types/validation.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { extractRelativeMarkdownLinks } from "../utils/markdown-links.ts";
import { getStringField } from "../utils/records.ts";

/** Maximum recommended line count for a `SKILL.md` file to prevent context bloat. */
export const MAX_SKILL_LINES = 120;

export interface SkillIntegrityResult {
  readonly findings: SchemaFinding[];
  readonly linkedAgents: string[];
}

const COMPATIBILITY_ROOTS = [
  FACTORY_LAYOUT.roots.templates,
  FACTORY_LAYOUT.roots.rules,
  FACTORY_LAYOUT.roots.skills,
  FACTORY_LAYOUT.roots.principles,
  FACTORY_LAYOUT.roots.agents,
].join("|");

/** Extracts canonical factory paths referenced in skill compatibility text. */
export function extractCompatibilityPaths(compatibility: string): string[] {
  const pattern = new RegExp(
    `(?<![A-Za-z0-9._/-])(?:${COMPATIBILITY_ROOTS})/[A-Za-z0-9._/-]+`,
    "g",
  );
  const results = new Set<string>();

  for (const match of compatibility.matchAll(pattern)) {
    // Strip trailing sentence punctuation such as periods or commas.
    const candidate = match[0].replace(/[.,;:]+$/, "");
    if (candidate.length > 0) {
      results.add(candidate);
    }
  }

  return [...results];
}

/**
 * Validates optional `<skill>/agents/openai.yaml` host metadata, ensuring valid
 * YAML with non-empty `interface.display_name` and `interface.short_description`.
 */
async function validateOpenAiAgentMetadata(
  skillDir: string,
  findings: SchemaFinding[],
): Promise<void> {
  const metadataPath = path.join(skillDir, "agents", "openai.yaml");
  if (!(await pathExists(metadataPath))) {
    return;
  }

  try {
    const raw = await readFile(metadataPath, "utf8");
    const parsed: unknown = parseYaml(raw);
    if (typeof parsed !== "object" || parsed === null) {
      findings.push({
        instancePath: "/agents/openai.yaml",
        message: "agents/openai.yaml must parse to a YAML object.",
      });
      return;
    }

    const ifaceEntry = Object.entries(parsed).find(
      ([entryKey]) => entryKey === "interface",
    );
    const iface = ifaceEntry?.[1];
    if (typeof iface !== "object" || iface === null) {
      findings.push({
        instancePath: "/agents/openai.yaml",
        message: 'agents/openai.yaml must define an "interface" object.',
      });
      return;
    }

    for (const requiredKey of ["display_name", "short_description"] as const) {
      const value = getStringField(iface, requiredKey);
      if (value === undefined || value.trim().length === 0) {
        findings.push({
          instancePath: `/agents/openai.yaml/interface/${requiredKey}`,
          message: `agents/openai.yaml interface.${requiredKey} must be a non-empty string.`,
        });
      }
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    findings.push({
      instancePath: "/agents/openai.yaml",
      message: `Failed to parse agents/openai.yaml: ${message}`,
    });
  }
}

/**
 * Checks that every Markdown file under `<skill>/references/` is explicitly
 * linked from `SKILL.md` (preventing dead reference docs) and contains no
 * broken relative links.
 */
async function validateSkillReferences(
  rootDir: string,
  skillDir: string,
  linkedFromSkill: ReadonlySet<string>,
  findings: SchemaFinding[],
): Promise<void> {
  const referencesDir = path.join(skillDir, "references");
  if (!(await pathExists(referencesDir))) {
    return;
  }

  const entries = await readdir(referencesDir, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".md")) {
      continue;
    }

    const refFullPath = path.join(referencesDir, entry.name);
    const refRepoRel = toPosixRelative(rootDir, refFullPath);

    if (!linkedFromSkill.has(refRepoRel)) {
      findings.push({
        instancePath: "/references",
        message: `Orphaned reference "${refRepoRel}" is not linked from SKILL.md.`,
      });
    }

    const refRaw = await readFile(refFullPath, "utf8");
    for (const refLink of extractRelativeMarkdownLinks(refRaw)) {
      const resolved = path.resolve(referencesDir, refLink);
      if (!(await pathExists(resolved))) {
        findings.push({
          instancePath: `/references/${entry.name}`,
          message: `Broken link "${refLink}" in "${refRepoRel}" (resolved to "${toPosixRelative(rootDir, resolved)}").`,
        });
      }
    }
  }
}

/**
 * Runs structural and anti-bloat integrity checks on a single `SKILL.md`:
 * line budget, `compatibility` path existence, Markdown link resolution,
 * `references/` wiring, and `agents/openai.yaml` metadata.
 */
export async function validateSkillIntegrity(
  rootDir: string,
  skillRelPath: string,
  rawMarkdown: string,
  frontmatterData: unknown,
): Promise<SkillIntegrityResult> {
  const findings: SchemaFinding[] = [];
  const linkedAgents = new Set<string>();
  const skillDir = path.dirname(path.resolve(rootDir, skillRelPath));

  // Enforce the line-count budget to keep skill prompts token-efficient.
  const lineCount = rawMarkdown.replace(/\r\n/g, "\n").split("\n").length;
  if (lineCount > MAX_SKILL_LINES) {
    findings.push({
      instancePath: "/body",
      message: `SKILL.md has ${lineCount} lines (exceeds token-efficiency budget of ${MAX_SKILL_LINES} lines).`,
    });
  }

  // Verify every template, rule, or reference path declared in `compatibility`.
  const compatibility = getStringField(frontmatterData, "compatibility");
  if (compatibility !== undefined) {
    for (const reqPath of extractCompatibilityPaths(compatibility)) {
      if (!(await pathExists(path.resolve(rootDir, reqPath)))) {
        findings.push({
          instancePath: "/compatibility",
          message: `Required compatibility path "${reqPath}" does not exist.`,
        });
      }
    }
  }

  // Verify relative Markdown links and collect any `agents/<name>/AGENT.md` owners.
  const linkedRelPaths = new Set<string>();
  for (const link of extractRelativeMarkdownLinks(rawMarkdown)) {
    const resolved = path.resolve(skillDir, link);
    const repoRel = toPosixRelative(rootDir, resolved);
    if (!(await pathExists(resolved))) {
      findings.push({
        instancePath: "/links",
        message: `Broken link "${link}" (resolved to "${repoRel}").`,
      });
      continue;
    }
    linkedRelPaths.add(repoRel);
    if (
      repoRel.startsWith(`${FACTORY_LAYOUT.roots.agents}/`) &&
      repoRel.endsWith("/AGENT.md")
    ) {
      linkedAgents.add(repoRel);
    }
  }

  await validateSkillReferences(rootDir, skillDir, linkedRelPaths, findings);
  await validateOpenAiAgentMetadata(skillDir, findings);

  return {
    findings,
    linkedAgents: [...linkedAgents].sort(),
  };
}

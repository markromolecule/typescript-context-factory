import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parse as parseYaml } from "yaml";

import type {
  DocumentValidationResult,
  SchemaFinding,
} from "../types/validation.js";

export const MAX_SKILL_LINES = 120;

export interface SkillIntegrityResult {
  findings: SchemaFinding[];
  linkedAgents: string[];
}

function toPosixRelative(rootDir: string, fullPath: string): string {
  return path.relative(rootDir, fullPath).split(path.sep).join("/");
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function stripFencedCodeBlocks(markdown: string): string {
  return markdown.replace(/^```[\s\S]*?^```/gm, "");
}

export function extractRelativeMarkdownLinks(markdown: string): string[] {
  const withoutCode = stripFencedCodeBlocks(markdown);
  const pattern = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  const targets = new Set<string>();

  for (const match of withoutCode.matchAll(pattern)) {
    const rawTarget = match[1];
    if (rawTarget === undefined) {
      continue;
    }
    if (
      rawTarget.startsWith("http://") ||
      rawTarget.startsWith("https://") ||
      rawTarget.startsWith("mailto:") ||
      rawTarget.startsWith("#")
    ) {
      continue;
    }
    const cleanTarget = rawTarget.split("#")[0];
    if (cleanTarget !== undefined && cleanTarget.length > 0) {
      targets.add(cleanTarget);
    }
  }

  return [...targets];
}

export function extractCompatibilityPaths(compatibility: string): string[] {
  const pattern =
    /\.(?:templates|rules|skills|principles|agents)\/[A-Za-z0-9._/-]+/g;
  const results = new Set<string>();

  for (const match of compatibility.matchAll(pattern)) {
    const candidate = match[0].replace(/[.,;:]+$/, "");
    if (candidate.length > 0) {
      results.add(candidate);
    }
  }

  return [...results];
}

function getStringField(data: unknown, key: string): string | undefined {
  if (typeof data !== "object" || data === null) {
    return undefined;
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  return entry !== undefined && typeof entry[1] === "string"
    ? entry[1]
    : undefined;
}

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

export async function validateSkillIntegrity(
  rootDir: string,
  skillRelPath: string,
  rawMarkdown: string,
  frontmatterData: unknown,
): Promise<SkillIntegrityResult> {
  const findings: SchemaFinding[] = [];
  const linkedAgents = new Set<string>();
  const fullSkillPath = path.resolve(rootDir, skillRelPath);
  const skillDir = path.dirname(fullSkillPath);

  const lineCount = rawMarkdown.replace(/\r\n/g, "\n").split("\n").length;
  if (lineCount > MAX_SKILL_LINES) {
    findings.push({
      instancePath: "/body",
      message: `SKILL.md has ${lineCount} lines (exceeds token-efficiency budget of ${MAX_SKILL_LINES} lines).`,
    });
  }

  const compatibility = getStringField(frontmatterData, "compatibility");
  if (compatibility !== undefined) {
    for (const reqPath of extractCompatibilityPaths(compatibility)) {
      const resolved = path.resolve(rootDir, reqPath);
      if (!(await pathExists(resolved))) {
        findings.push({
          instancePath: "/compatibility",
          message: `Required compatibility path "${reqPath}" does not exist.`,
        });
      }
    }
  }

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
    if (repoRel.startsWith(".agents/") && repoRel.endsWith("/AGENT.md")) {
      linkedAgents.add(repoRel);
    }
  }

  const referencesDir = path.join(skillDir, "references");
  if (await pathExists(referencesDir)) {
    const entries = await readdir(referencesDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".md")) {
        continue;
      }
      const refFullPath = path.join(referencesDir, entry.name);
      const refRepoRel = toPosixRelative(rootDir, refFullPath);
      if (!linkedRelPaths.has(refRepoRel)) {
        findings.push({
          instancePath: "/references",
          message: `Orphaned reference "${refRepoRel}" is not linked from SKILL.md.`,
        });
      }

      const refRaw = await readFile(refFullPath, "utf8");
      for (const refLink of extractRelativeMarkdownLinks(refRaw)) {
        const resolved = path.resolve(referencesDir, refLink);
        const targetRepoRel = toPosixRelative(rootDir, resolved);
        if (!(await pathExists(resolved))) {
          findings.push({
            instancePath: `/references/${entry.name}`,
            message: `Broken link "${refLink}" in "${refRepoRel}" (resolved to "${targetRepoRel}").`,
          });
        }
      }
    }
  }

  await validateOpenAiAgentMetadata(skillDir, findings);

  return {
    findings,
    linkedAgents: [...linkedAgents].sort(),
  };
}

export function validateAgentSkillCrossReferences(
  documents: DocumentValidationResult[],
  agentSkills: Map<string, Set<string>>,
  skillAgents: Map<string, Set<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  for (const [agentPath, skills] of agentSkills) {
    const doc = docsByPath.get(agentPath);
    if (doc === undefined) {
      continue;
    }

    for (const skillPath of skills) {
      const referencedAgents = skillAgents.get(skillPath);
      if (referencedAgents === undefined) {
        doc.findings.push({
          instancePath: "/skills",
          message: `Referenced skill "${skillPath}" does not exist.`,
        });
        doc.valid = false;
      } else if (!referencedAgents.has(agentPath)) {
        doc.findings.push({
          instancePath: "/skills",
          message: `Referenced skill "${skillPath}" does not link back to "${agentPath}".`,
        });
        doc.valid = false;
      }
    }
  }

  for (const [skillPath, agents] of skillAgents) {
    const doc = docsByPath.get(skillPath);
    if (doc === undefined) {
      continue;
    }

    for (const agentPath of agents) {
      const referencedSkills = agentSkills.get(agentPath);
      if (referencedSkills === undefined) {
        doc.findings.push({
          instancePath: "/agents",
          message: `Linked agent "${agentPath}" does not exist.`,
        });
        doc.valid = false;
      } else if (!referencedSkills.has(skillPath)) {
        doc.findings.push({
          instancePath: "/agents",
          message: `Linked agent "${agentPath}" does not list "${skillPath}" in skills.`,
        });
        doc.valid = false;
      }
    }
  }
}

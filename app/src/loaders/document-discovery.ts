import { readdir } from "node:fs/promises";
import path from "node:path";

import type { DocumentKind } from "../types/validation.js";
import { pathExists, walkFiles } from "../utils/fs.js";

/**
 * Known directory-level index READMEs validated against `schemas/index.schema.json`.
 */
const INDEX_README_CANDIDATES: readonly string[] = [
  "README.md",
  ".agents/README.md",
  ".evals/README.md",
  ".rules/README.md",
  ".skills/README.md",
  ".templates/README.md",
  "app/README.md",
  "docs/README.md",
  "schemas/README.md",
  "scripts/README.md",
];

export interface DocumentGroup {
  readonly kind: DocumentKind;
  readonly files: string[];
}

/**
 * Lists top-level Markdown files directly inside `dirPath` (non-recursive).
 */
export async function listFlatMarkdownFiles(
  dirPath: string,
): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(dirPath, entry.name))
    .sort();
}

/**
 * Lists all `<agent>/AGENT.md` specification files under `.agents/`.
 */
export async function listAgentSpecFiles(agentsDir: string): Promise<string[]> {
  if (!(await pathExists(agentsDir))) {
    return [];
  }
  const entries = await readdir(agentsDir, { withFileTypes: true });
  const specs: string[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const candidate = path.join(agentsDir, entry.name, "AGENT.md");
    if (await pathExists(candidate)) {
      specs.push(candidate);
    }
  }

  return specs.sort();
}

/**
 * Recursively discovers all `SKILL.md` files under `.skills/`.
 */
export async function listSkillFiles(skillsDir: string): Promise<string[]> {
  return walkFiles(skillsDir, (name) => name === "SKILL.md");
}

/**
 * Recursively discovers all JSON eval suites under `.evals/`, excluding
 * generated run artifacts under `.evals/results/`.
 */
export async function listEvalJsonFiles(evalsDir: string): Promise<string[]> {
  return walkFiles(
    evalsDir,
    (name) => name.endsWith(".json"),
    new Set(["results"]),
  );
}

/**
 * Returns existing index README paths from the canonical repository layout.
 */
export async function listIndexReadmes(rootDir: string): Promise<string[]> {
  const existing: string[] = [];
  for (const relPath of INDEX_README_CANDIDATES) {
    const fullPath = path.resolve(rootDir, relPath);
    if (await pathExists(fullPath)) {
      existing.push(fullPath);
    }
  }
  return existing;
}

/**
 * Discovers every schema-validated document across the repository grouped by
 * `DocumentKind` in a deterministic order.
 */
export async function discoverRepositoryDocuments(
  rootDir: string,
): Promise<DocumentGroup[]> {
  return [
    {
      kind: "principle",
      files: await listFlatMarkdownFiles(path.resolve(rootDir, ".principles")),
    },
    {
      kind: "global-rule",
      files: await listFlatMarkdownFiles(
        path.resolve(rootDir, ".rules/global"),
      ),
    },
    {
      kind: "typescript-rule",
      files: await walkFiles(
        path.resolve(rootDir, ".rules/typescript"),
        (name) => name.endsWith(".md") && name !== "README.md",
      ),
    },
    {
      kind: "agent",
      files: await listAgentSpecFiles(path.resolve(rootDir, ".agents")),
    },
    {
      kind: "skill",
      files: await listSkillFiles(path.resolve(rootDir, ".skills")),
    },
    {
      kind: "eval",
      files: await listEvalJsonFiles(path.resolve(rootDir, ".evals")),
    },
    {
      kind: "index",
      files: await listIndexReadmes(rootDir),
    },
  ];
}

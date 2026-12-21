import { readdir } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import type { DocumentKind } from "../types/validation.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";

/**
 * Required repository-level and category-hub `README.md` paths that must exist
 * and validate against `schemas/index.schema.json`.
 */
export const REQUIRED_INDEX_READMES: readonly string[] = [
  FACTORY_LAYOUT.roots.readme,
  `${FACTORY_LAYOUT.roots.agents}/README.md`,
  `${FACTORY_LAYOUT.roots.evals}/README.md`,
  FACTORY_LAYOUT.roots.githubIndex,
  `${FACTORY_LAYOUT.roots.principles}/README.md`,
  `${FACTORY_LAYOUT.roots.rules}/README.md`,
  `${FACTORY_LAYOUT.roots.rules}/global/README.md`,
  `${FACTORY_LAYOUT.roots.rules}/typescript/README.md`,
  `${FACTORY_LAYOUT.roots.skills}/README.md`,
  `${FACTORY_LAYOUT.roots.templates}/README.md`,
  `${FACTORY_LAYOUT.roots.docs}/README.md`,
  `${FACTORY_LAYOUT.roots.docs}/adr/README.md`,
  `${FACTORY_LAYOUT.roots.docs}/context/README.md`,
  `${FACTORY_LAYOUT.roots.docs}/guide/README.md`,
  `${FACTORY_LAYOUT.roots.docs}/tasks/README.md`,
  `${FACTORY_LAYOUT.roots.schemas}/README.md`,
  `${FACTORY_LAYOUT.roots.scripts}/README.md`,
];

export interface DocumentGroup {
  readonly kind: DocumentKind;
  readonly files: string[];
}

/**
 * Lists top-level Markdown files directly inside `dirPath` (non-recursive),
 * excluding directory index `README.md` files.
 */
export async function listFlatMarkdownFiles(
  dirPath: string,
): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".md") &&
        entry.name !== "README.md",
    )
    .map((entry) => path.join(dirPath, entry.name))
    .sort();
}

/**
 * Lists immediate subdirectory names directly inside `dirPath`, sorted
 * lexicographically.
 */
export async function listImmediateSubdirectories(
  dirPath: string,
): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

/**
 * Lists all `<agent>/AGENT.md` specification files under `agents/`.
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
 * Recursively discovers all `SKILL.md` files under `skills/`.
 */
export async function listSkillFiles(skillsDir: string): Promise<string[]> {
  return walkFiles(skillsDir, (name) => name === "SKILL.md");
}

/**
 * Recursively discovers all JSON eval suites under `evals/`, excluding
 * generated run artifacts under `evals/results/`.
 */
export async function listEvalJsonFiles(evalsDir: string): Promise<string[]> {
  return walkFiles(
    evalsDir,
    (name) => name.endsWith(".json"),
    new Set(["results"]),
  );
}

/**
 * Dynamically discovers every index `README.md` across the repository plus
 * `.github/AUTOMATION.md` (excluding generated `evals/results/`, `node_modules/`,
 * `.git/`, and `dist/`).
 */
export async function listIndexReadmes(rootDir: string): Promise<string[]> {
  return walkFiles(rootDir, (name, fullPath) => {
    const relPath = toPosixRelative(rootDir, fullPath);
    if (relPath === FACTORY_LAYOUT.roots.githubIndex) {
      return true;
    }
    return (
      name === "README.md" &&
      !relPath.startsWith(`${FACTORY_LAYOUT.roots.evals}/results/`)
    );
  });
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
      files: await listFlatMarkdownFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.principles),
      ),
    },
    {
      kind: "global-rule",
      files: await listFlatMarkdownFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.rules, "global"),
      ),
    },
    {
      kind: "typescript-rule",
      files: await walkFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.rules, "typescript"),
        (name) => name.endsWith(".md") && name !== "README.md",
      ),
    },
    {
      kind: "agent",
      files: await listAgentSpecFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.agents),
      ),
    },
    {
      kind: "skill",
      files: await listSkillFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.skills),
      ),
    },
    {
      kind: "eval",
      files: await listEvalJsonFiles(
        path.resolve(rootDir, FACTORY_LAYOUT.roots.evals),
      ),
    },
    {
      kind: "index",
      files: await listIndexReadmes(rootDir),
    },
  ];
}

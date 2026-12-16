import { access, readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.js";
import type {
  DocumentKind,
  DocumentValidationResult,
  ValidationSummary,
} from "../types/validation.js";
import {
  loadSchemaRegistry,
  SCHEMA_FILES,
  validateAgainstSchema,
} from "../validators/schema-validator.js";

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

async function listMarkdownFiles(dirPath: string): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(dirPath, entry.name))
    .sort();
}

async function listMarkdownFilesRecursive(dirPath: string): Promise<string[]> {
  if (!(await pathExists(dirPath))) {
    return [];
  }
  const entries = await readdir(dirPath, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listMarkdownFilesRecursive(fullPath)));
    } else if (
      entry.isFile() &&
      entry.name.endsWith(".md") &&
      entry.name !== "README.md"
    ) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

async function listAgentSpecFiles(agentsDir: string): Promise<string[]> {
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

async function listIndexReadmes(rootDir: string): Promise<string[]> {
  const candidates = [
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
  const existing: string[] = [];

  for (const relPath of candidates) {
    const fullPath = path.resolve(rootDir, relPath);
    if (await pathExists(fullPath)) {
      existing.push(fullPath);
    }
  }

  return existing;
}

function extractStringList(data: unknown, key: string): string[] {
  if (typeof data !== "object" || data === null) {
    return [];
  }
  const entry = Object.entries(data).find(([entryKey]) => entryKey === key);
  if (entry === undefined || !Array.isArray(entry[1])) {
    return [];
  }
  return entry[1].filter((item): item is string => typeof item === "string");
}

function validatePrincipleRuleCrossReferences(
  documents: DocumentValidationResult[],
  principleAppliesTo: Map<string, Set<string>>,
  rulePrinciples: Map<string, Set<string>>,
): void {
  const docsByPath = new Map(documents.map((doc) => [doc.filePath, doc]));

  for (const [rulePath, principles] of rulePrinciples) {
    const doc = docsByPath.get(rulePath);
    if (doc === undefined) {
      continue;
    }

    for (const principlePath of principles) {
      const principleTargets = principleAppliesTo.get(principlePath);
      if (principleTargets === undefined) {
        doc.findings.push({
          instancePath: "/principles",
          message: `Referenced principle "${principlePath}" does not exist.`,
        });
        doc.valid = false;
      } else if (!principleTargets.has(rulePath)) {
        doc.findings.push({
          instancePath: "/principles",
          message: `Referenced principle "${principlePath}" does not list "${rulePath}" in appliesTo.`,
        });
        doc.valid = false;
      }
    }
  }

  for (const [principlePath, rulePaths] of principleAppliesTo) {
    const doc = docsByPath.get(principlePath);
    if (doc === undefined) {
      continue;
    }

    for (const rulePath of rulePaths) {
      if (!rulePath.startsWith(".rules/typescript/")) {
        continue;
      }
      const referencedPrinciples = rulePrinciples.get(rulePath);
      if (referencedPrinciples === undefined) {
        doc.findings.push({
          instancePath: "/appliesTo",
          message: `Referenced rule "${rulePath}" does not exist.`,
        });
        doc.valid = false;
      } else if (!referencedPrinciples.has(principlePath)) {
        doc.findings.push({
          instancePath: "/appliesTo",
          message: `Referenced rule "${rulePath}" does not list "${principlePath}" in principles.`,
        });
        doc.valid = false;
      }
    }
  }
}

export async function validateContextRepository(
  rootDir: string,
): Promise<ValidationSummary> {
  const registry = await loadSchemaRegistry(rootDir);
  const documents: DocumentValidationResult[] = [];
  const principleAppliesTo = new Map<string, Set<string>>();
  const rulePrinciples = new Map<string, Set<string>>();

  const targets: Array<{ kind: DocumentKind; files: string[] }> = [
    {
      kind: "principle",
      files: await listMarkdownFiles(path.resolve(rootDir, ".principles")),
    },
    {
      kind: "global-rule",
      files: await listMarkdownFiles(path.resolve(rootDir, ".rules/global")),
    },
    {
      kind: "typescript-rule",
      files: await listMarkdownFilesRecursive(
        path.resolve(rootDir, ".rules/typescript"),
      ),
    },
    {
      kind: "agent",
      files: await listAgentSpecFiles(path.resolve(rootDir, ".agents")),
    },
    {
      kind: "index",
      files: await listIndexReadmes(rootDir),
    },
  ];

  for (const { kind, files } of targets) {
    const validator = registry.validators[kind];
    const schemaPath = SCHEMA_FILES[kind];

    for (const fullPath of files) {
      const filePath = toPosixRelative(rootDir, fullPath);
      if (validator === undefined) {
        documents.push({
          filePath,
          kind,
          schemaPath,
          valid: false,
          parseError: `Schema "${schemaPath}" failed to compile.`,
          findings: [],
        });
        continue;
      }

      try {
        const raw = await readFile(fullPath, "utf8");
        const parsed = parseMarkdownFrontmatter(raw);
        if (!parsed.hasFrontmatter) {
          documents.push({
            filePath,
            kind,
            schemaPath,
            valid: false,
            findings: [
              {
                instancePath: "/",
                message: "Missing YAML frontmatter block.",
              },
            ],
          });
          continue;
        }

        const findings = validateAgainstSchema(validator, parsed.data);
        if (kind === "principle") {
          principleAppliesTo.set(
            filePath,
            new Set(extractStringList(parsed.data, "appliesTo")),
          );
        } else if (kind === "typescript-rule") {
          rulePrinciples.set(
            filePath,
            new Set(extractStringList(parsed.data, "principles")),
          );
        }
        documents.push({
          filePath,
          kind,
          schemaPath,
          valid: findings.length === 0,
          findings,
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        documents.push({
          filePath,
          kind,
          schemaPath,
          valid: false,
          parseError: message,
          findings: [],
        });
      }
    }
  }

  validatePrincipleRuleCrossReferences(
    documents,
    principleAppliesTo,
    rulePrinciples,
  );

  return {
    schemasLoaded: registry.schemasLoaded,
    schemaErrors: registry.schemaErrors,
    documents,
  };
}

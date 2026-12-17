import { readFile } from "node:fs/promises";
import path from "node:path";

import type { ValidateFunction } from "ajv";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.js";
import type {
  DocumentKind,
  DocumentValidationResult,
  ValidationSummary,
} from "../types/validation.js";
import { pathExists, toPosixRelative } from "../utils/fs.js";
import { getStringListField } from "../utils/records.js";
import {
  validateAgentSkillCrossReferences,
  validatePrincipleRuleCrossReferences,
} from "../validators/cross-references.js";
import {
  loadSchemaRegistry,
  SCHEMA_FILES,
  validateAgainstSchema,
} from "../validators/schema-validator.js";
import { validateAgentIntegrity } from "../validators/agent-integrity.js";
import { validateSkillIntegrity } from "../validators/skill-integrity.js";
import { discoverRepositoryDocuments } from "./document-discovery.js";

/**
 * Tracks bidirectional references collected while validating individual files
 * so graph-level integrity checks can run once all documents are parsed.
 */
interface ReferenceGraph {
  readonly principleAppliesTo: Map<string, Set<string>>;
  readonly rulePrinciples: Map<string, Set<string>>;
  readonly agentSkills: Map<string, Set<string>>;
  readonly skillAgents: Map<string, Set<string>>;
}

/**
 * Validates a JSON eval fixture against `schemas/eval.schema.json` and ensures
 * every skill, agent, and rule path it targets exists on disk.
 */
async function validateEvalDocument(
  rootDir: string,
  filePath: string,
  schemaPath: string,
  raw: string,
  validator: ValidateFunction,
): Promise<DocumentValidationResult> {
  const parsedJson: unknown = JSON.parse(raw);
  const findings = validateAgainstSchema(validator, parsedJson);

  for (const refKey of [
    "targetSkills",
    "targetAgents",
    "targetRules",
  ] as const) {
    for (const targetPath of getStringListField(parsedJson, refKey)) {
      if (!(await pathExists(path.resolve(rootDir, targetPath)))) {
        findings.push({
          instancePath: `/${refKey}`,
          message: `Referenced path "${targetPath}" does not exist.`,
        });
      }
    }
  }

  return {
    filePath,
    kind: "eval",
    schemaPath,
    valid: findings.length === 0,
    findings,
  };
}

/**
 * Validates a Markdown context document's YAML frontmatter against its schema,
 * runs extra skill integrity checks when `kind === "skill"`, and records graph
 * edges into `graph` for cross-reference verification.
 */
async function validateMarkdownDocument(
  rootDir: string,
  filePath: string,
  kind: Exclude<DocumentKind, "eval">,
  schemaPath: string,
  raw: string,
  validator: ValidateFunction,
  graph: ReferenceGraph,
): Promise<DocumentValidationResult> {
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    return {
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
    };
  }

  const findings = validateAgainstSchema(validator, parsed.data);

  // Record cross-reference graph edges and run skill-specific structural checks.
  if (kind === "principle") {
    graph.principleAppliesTo.set(
      filePath,
      new Set(getStringListField(parsed.data, "appliesTo")),
    );
  } else if (kind === "typescript-rule") {
    graph.rulePrinciples.set(
      filePath,
      new Set(getStringListField(parsed.data, "principles")),
    );
  } else if (kind === "agent") {
    const integrity = await validateAgentIntegrity(rootDir, filePath, raw);
    findings.push(...integrity.findings);
    graph.agentSkills.set(
      filePath,
      new Set(getStringListField(parsed.data, "skills")),
    );
  } else if (kind === "skill") {
    const integrity = await validateSkillIntegrity(
      rootDir,
      filePath,
      raw,
      parsed.data,
    );
    findings.push(...integrity.findings);
    graph.skillAgents.set(filePath, new Set(integrity.linkedAgents));
  }

  return {
    filePath,
    kind,
    schemaPath,
    valid: findings.length === 0,
    findings,
  };
}

/**
 * Validates all schemas, Markdown frontmatter contracts, JSON eval suites,
 * skill integrity rules, and bidirectional cross-references across `rootDir`.
 */
export async function validateContextRepository(
  rootDir: string,
): Promise<ValidationSummary> {
  const registry = await loadSchemaRegistry(rootDir);
  const groups = await discoverRepositoryDocuments(rootDir);
  const documents: DocumentValidationResult[] = [];
  const graph: ReferenceGraph = {
    principleAppliesTo: new Map(),
    rulePrinciples: new Map(),
    agentSkills: new Map(),
    skillAgents: new Map(),
  };

  for (const { kind, files } of groups) {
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
        const result =
          kind === "eval"
            ? await validateEvalDocument(
                rootDir,
                filePath,
                schemaPath,
                raw,
                validator,
              )
            : await validateMarkdownDocument(
                rootDir,
                filePath,
                kind,
                schemaPath,
                raw,
                validator,
                graph,
              );
        documents.push(result);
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

  // Enforce symmetric links across principles<->rules and agents<->skills.
  validatePrincipleRuleCrossReferences(
    documents,
    graph.principleAppliesTo,
    graph.rulePrinciples,
  );
  validateAgentSkillCrossReferences(
    documents,
    graph.agentSkills,
    graph.skillAgents,
  );

  return {
    schemasLoaded: registry.schemasLoaded,
    schemaErrors: registry.schemaErrors,
    documents,
  };
}

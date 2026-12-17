import { readFile } from "node:fs/promises";
import path from "node:path";

import Ajv2020Module from "ajv/dist/2020.js";
import addFormatsModule from "ajv-formats";
import type { ErrorObject, ValidateFunction } from "ajv";

import type { DocumentKind, SchemaFinding } from "../types/validation.js";

// Handle CJS/ESM default-export interop under NodeNext module resolution.
const Ajv2020 = Ajv2020Module.default ?? Ajv2020Module;
const addFormats = addFormatsModule.default ?? addFormatsModule;

/** Canonical Draft 2020-12 JSON Schema path for each repository document kind. */
export const SCHEMA_FILES: Record<DocumentKind, string> = {
  principle: "schemas/principles.schema.json",
  "global-rule": "schemas/global-rule.schema.json",
  "typescript-rule": "schemas/typescript-rule.schema.json",
  agent: "schemas/agent.schema.json",
  skill: "schemas/skill.schema.json",
  eval: "schemas/eval.schema.json",
  index: "schemas/index.schema.json",
};

export interface CompiledSchemaRegistry {
  validators: Partial<Record<DocumentKind, ValidateFunction>>;
  schemasLoaded: string[];
  schemaErrors: Array<{ filePath: string; message: string }>;
}

/**
 * Normalizes a raw Ajv `ErrorObject` into a compact `SchemaFinding`.
 */
function formatAjvError(error: ErrorObject): SchemaFinding {
  const instancePath = error.instancePath || "/";
  const message = error.message ?? "Schema validation error";
  return { instancePath, message };
}

/**
 * Reads and compiles every JSON Schema declared in `SCHEMA_FILES` using
 * Draft 2020-12 Ajv with standard format validators (`date`, `uri`, etc.).
 */
export async function loadSchemaRegistry(
  rootDir: string,
): Promise<CompiledSchemaRegistry> {
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  const validators: Partial<Record<DocumentKind, ValidateFunction>> = {};
  const schemasLoaded: string[] = [];
  const schemaErrors: Array<{ filePath: string; message: string }> = [];

  for (const [kind, relPath] of Object.entries(SCHEMA_FILES) as Array<
    [DocumentKind, string]
  >) {
    const fullPath = path.resolve(rootDir, relPath);
    try {
      const raw = await readFile(fullPath, "utf8");
      const schema = JSON.parse(raw) as Record<string, unknown>;
      validators[kind] = ajv.compile(schema);
      schemasLoaded.push(relPath);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      schemaErrors.push({ filePath: relPath, message });
    }
  }

  return { validators, schemasLoaded, schemaErrors };
}

/**
 * Runs a compiled Ajv validator against `data` and returns formatted findings
 * (empty array when valid).
 */
export function validateAgainstSchema(
  validator: ValidateFunction,
  data: unknown,
): SchemaFinding[] {
  const isValid = validator(data);
  if (isValid) {
    return [];
  }
  return (validator.errors ?? []).map(formatAjvError);
}

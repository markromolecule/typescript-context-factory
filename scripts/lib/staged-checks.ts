import path from "node:path";

import { isSecretFilename } from "./gates/workflow-gates.ts";

const FORMAT_EXTENSIONS = new Set([
  ".md",
  ".ts",
  ".tsx",
  ".json",
  ".yaml",
  ".yml",
]);
const AUTHORED_ROOTS = [
  "agents/",
  "evals/",
  "principles/",
  "rules/",
  "skills/",
  "templates/",
  "schemas/",
  "docs/",
] as const;

export interface StagedChecks {
  readonly formatting: readonly string[];
  readonly requiresStrictValidation: boolean;
  readonly secretPaths: readonly string[];
}

/** Classifies staged paths for the fast pre-commit checks. */
export function classifyStagedPaths(paths: readonly string[]): StagedChecks {
  const normalized = paths.map((filePath) => filePath.replaceAll("\\", "/"));
  return {
    formatting: normalized.filter((filePath) =>
      FORMAT_EXTENSIONS.has(path.posix.extname(filePath).toLowerCase()),
    ),
    requiresStrictValidation: normalized.some(
      (filePath) =>
        filePath === "README.md" ||
        filePath.endsWith("/README.md") ||
        AUTHORED_ROOTS.some((root) => filePath.startsWith(root)),
    ),
    secretPaths: normalized.filter(isSecretFilename),
  };
}

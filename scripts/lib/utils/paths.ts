import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Resolves the root directory of typescript-context-factory from this module's
 * location (`scripts/lib/utils/paths.ts` -> repository root), so scripts locate
 * `.skills/`, `.templates/`, `.rules/`, and `.principles/` even when invoked
 * from another repository (e.g. a Git submodule host).
 */
export function resolveFactoryRoot(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(currentDir, "..", "..", "..");
}

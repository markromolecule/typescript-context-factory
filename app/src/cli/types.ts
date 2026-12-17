import path from "node:path";
import { fileURLToPath } from "node:url";

export interface CliContext {
  readonly factoryRoot: string;
  readonly cwd: string;
  readonly version: string;
}

export interface CliCommand {
  readonly name: string;
  readonly summary: string;
  readonly usage: string;
  readonly details: string;
  run(args: readonly string[], ctx: CliContext): Promise<number>;
}

/**
 * Resolves the root directory of typescript-context-factory from this module's location
 * (`dist/cli/paths.js` -> repository root), so the CLI locates `.skills/`, `.templates/`,
 * `.rules/`, and `.principles/` even when invoked from another repository.
 */
export function resolveFactoryRoot(): string {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(currentDir, "..", "..");
}

export function formatCommandHelp(cmd: CliCommand): string {
  return [
    `${cmd.name} — ${cmd.summary}`,
    "",
    `Usage:`,
    `  ctx ${cmd.usage}`,
    "",
    cmd.details.trimEnd(),
  ].join("\n");
}

export function hasHelpFlag(args: readonly string[]): boolean {
  return args.includes("-h") || args.includes("--help");
}

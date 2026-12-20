import { spawn } from "node:child_process";

import { scaffoldArtifact, type ArtifactKind } from "./lib/scaffolding.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

function printUsage(): void {
  process.stdout.write(
    "Usage: pnpm new <skill|rule|agent|principle|adr> <kebab-case-name> [--domain <typescript-rule-domain>]\n",
  );
}

function parseArgs(args: readonly string[]): {
  kind: ArtifactKind;
  slug: string;
  domain?: string;
} {
  const [kindValue, slug, ...options] = args;
  if (
    kindValue !== "skill" &&
    kindValue !== "rule" &&
    kindValue !== "agent" &&
    kindValue !== "principle" &&
    kindValue !== "adr"
  ) {
    throw new Error("kind must be skill, rule, agent, principle, or adr.");
  }
  if (slug === undefined) throw new Error("An artifact name is required.");

  let domain: string | undefined;
  for (let index = 0; index < options.length; index += 1) {
    if (options[index] !== "--domain" || options[index + 1] === undefined) {
      throw new Error(`Unknown or incomplete option: ${options[index]}`);
    }
    domain = options[index + 1];
    index += 1;
  }
  if (domain !== undefined && kindValue !== "rule") {
    throw new Error("--domain is only valid for a TypeScript rule.");
  }
  return domain === undefined
    ? { kind: kindValue, slug }
    : { kind: kindValue, slug, domain };
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    printUsage();
    return;
  }
  const options = parseArgs(args);
  const rootDir = resolveFactoryRoot();
  const result = await scaffoldArtifact({ rootDir, ...options });
  process.stdout.write(`Created ${result.createdPaths.join(", ")}\n`);

  const sync = spawn("pnpm", ["sync:indexes"], {
    cwd: rootDir,
    stdio: "inherit",
  });
  const exitCode = await new Promise<number>((resolve, reject) => {
    sync.once("error", reject);
    sync.once("close", (code) => resolve(code ?? 1));
  });
  if (exitCode !== 0)
    throw new Error(`Index sync failed with exit code ${exitCode}.`);
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});

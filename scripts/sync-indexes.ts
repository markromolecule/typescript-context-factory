import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { collectIndexTargets } from "./lib/loaders/index-targets.ts";
import {
  GENERATED_INDEX_END,
  GENERATED_INDEX_START,
  replaceGeneratedIndexBlock,
} from "./lib/utils/marked-index.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const rootDir = resolveFactoryRoot();
const dryRun = process.argv.includes("--dry-run");

function renderGeneratedLinks(
  indexPath: string,
  targets: readonly string[],
): string {
  const indexDir = path.posix.dirname(indexPath);
  const links = targets.map((target) => {
    const href = path.posix.relative(indexDir, target) || ".";
    const label = href;
    return `- [\`${label}\`](${href})`;
  });
  return ["### Generated coverage links", "", ...links].join("\n");
}

async function main(): Promise<void> {
  const indexes = await collectIndexTargets(rootDir);
  let changed = 0;
  for (const [indexPath, targets] of indexes) {
    const absolutePath = path.resolve(rootDir, indexPath);
    const original = await readFile(absolutePath, "utf8");
    const updated = replaceGeneratedIndexBlock(
      original,
      renderGeneratedLinks(indexPath, targets),
    );
    if (updated === original) continue;
    changed += 1;
    if (!dryRun) await writeFile(absolutePath, updated, "utf8");
    process.stdout.write(
      `${dryRun ? "Would update" : "Updated"} ${indexPath}\n`,
    );
  }
  process.stdout.write(
    `${dryRun ? "Would update" : "Updated"} ${changed} index(es).\n` +
      `Markers: ${GENERATED_INDEX_START} … ${GENERATED_INDEX_END}\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});

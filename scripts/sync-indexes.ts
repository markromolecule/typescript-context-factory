#!/usr/bin/env node
import { syncPrincipleRuleGraph } from "./lib/sync/graph-sync.ts";
import { syncRepositoryIndexes } from "./lib/sync/index-sync.ts";
import {
  GENERATED_INDEX_END,
  GENERATED_INDEX_START,
} from "./lib/utils/marked-index.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const indexesOnly = args.has("--indexes-only");
  const graphOnly = args.has("--graph-only");
  const rootDir = resolveFactoryRoot();
  const verb = dryRun ? "Would update" : "Updated";

  if (!indexesOnly) {
    const graphResult = await syncPrincipleRuleGraph(rootDir, dryRun);
    for (const filePath of graphResult.updatedPaths) {
      process.stdout.write(`${verb} ${filePath}\n`);
    }
    process.stdout.write(
      `${verb} ${graphResult.updatedPaths.length} principle graph file(s).\n`,
    );
  }

  if (!graphOnly) {
    const indexResult = await syncRepositoryIndexes(rootDir, dryRun);
    for (const filePath of indexResult.updatedPaths) {
      process.stdout.write(`${verb} ${filePath}\n`);
    }
    process.stdout.write(
      `${verb} ${indexResult.updatedPaths.length} index(es) (${GENERATED_INDEX_START} … ${GENERATED_INDEX_END}).\n`,
    );
  }
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exitCode = 1;
});

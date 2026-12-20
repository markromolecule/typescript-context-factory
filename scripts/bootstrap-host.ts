#!/usr/bin/env node
import { parseArgs } from "node:util";

import { bootstrapHostRepository } from "./lib/sync/host-bootstrap.ts";
import { ALL_TARGET_IDS, parseTargetList } from "./lib/targets.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "bootstrap-host.ts — One-step host repository setup: sync skills and wire lean AGENTS.md / CLAUDE.md pointers",
  "",
  "Usage:",
  "  node .context-factory/scripts/bootstrap-host.ts [--targets <list>] [--dry-run]",
  "",
  "Options:",
  `  --targets <list>  Comma-separated AI client targets: ${ALL_TARGET_IDS.join(", ")}, or all (default: codex,claude)`,
  "  --dry-run         Preview actions without writing files",
  "  -h, --help        Show this help message",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      targets: { type: "string", default: "codex,claude" },
      "dry-run": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const result = await bootstrapHostRepository({
    factoryRoot: resolveFactoryRoot(),
    hostRoot: process.cwd(),
    targets: parseTargetList(values.targets),
    dryRun: values["dry-run"],
    log: (line) => console.log(line),
  });

  const prefix = values["dry-run"] ? "[dry-run] " : "";
  console.log(
    `\n${prefix}Bootstrap complete: skills=${result.skills.filesWritten} file(s), AGENTS.md=${result.agentsMd}, CLAUDE.md=${result.claudeMd}.`,
  );
  for (const warning of result.warnings) {
    console.warn(`  ! ${warning}`);
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});

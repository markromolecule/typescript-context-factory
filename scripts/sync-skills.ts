#!/usr/bin/env node
import { parseArgs } from "node:util";

import { syncSkills } from "./lib/sync/skill-sync.ts";
import { ALL_TARGET_IDS, parseTargetList } from "./lib/targets.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const HELP_TEXT = [
  "sync-skills.ts — Export flat factory skills with portable links to AI client folders",
  "",
  "Usage:",
  "  node scripts/sync-skills.ts [--global] [--targets <list>] [--clean] [--dry-run]",
  "",
  "Options:",
  `  --targets <list>   Comma-separated targets: ${ALL_TARGET_IDS.join(", ")}, or all (default: codex,claude)`,
  "  --global           Sync into user home (~) so skills work in every repo",
  "  --clean            Prune stale factory-managed files/skills tracked in .factory-sync-manifest.json",
  "  --dry-run          Print planned file writes and deletions without modifying disk",
  "  -h, --help         Show this help message",
  "",
  "Examples:",
  "  node scripts/sync-skills.ts --targets codex,claude --clean --dry-run",
  "  node scripts/sync-skills.ts --global --targets all",
].join("\n");

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      targets: { type: "string", default: "codex,claude" },
      global: { type: "boolean", default: false },
      clean: { type: "boolean", default: false },
      "dry-run": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  const summary = await syncSkills({
    factoryRoot: resolveFactoryRoot(),
    cwd: process.cwd(),
    targets: parseTargetList(values.targets),
    global: values.global,
    clean: values.clean,
    dryRun: values["dry-run"],
    log: (line) => console.log(line),
  });

  const cleanSummary =
    values.clean || summary.filesRemoved > 0
      ? `, ${summary.filesRemoved} stale file(s) ${values["dry-run"] ? "planned for removal" : "removed"}`
      : "";
  console.log(
    `\nDone: ${summary.filesWritten} file(s) ${values["dry-run"] ? "planned" : "synced"}${cleanSummary}.`,
  );
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});

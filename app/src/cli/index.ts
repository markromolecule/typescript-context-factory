#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import path from "node:path";

import { COMMANDS, findCommand } from "./commands/registry.js";
import {
  formatCommandHelp,
  hasHelpFlag,
  resolveFactoryRoot,
  type CliContext,
} from "./types.js";

async function readVersion(factoryRoot: string): Promise<string> {
  try {
    const raw = await readFile(path.join(factoryRoot, "package.json"), "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "version" in parsed &&
      typeof parsed.version === "string"
    ) {
      return parsed.version;
    }
  } catch {
    // Fallback below if package.json cannot be read.
  }
  return "0.0.0";
}

function formatGlobalHelp(version: string): string {
  const commandLines = COMMANDS.map(
    (cmd) => `  ${cmd.name.padEnd(12)} ${cmd.summary}`,
  );

  return [
    `typescript-context-factory (ctx) v${version}`,
    "",
    "Usage:",
    "  ctx <command> [options]",
    "",
    "Commands:",
    ...commandLines,
    "",
    "Options:",
    "  -h, --help     Show global or command help (e.g. ctx install --help)",
    "  -v, --version  Show CLI version",
  ].join("\n");
}

async function main(): Promise<void> {
  const factoryRoot = resolveFactoryRoot();
  const version = await readVersion(factoryRoot);
  const ctx: CliContext = {
    factoryRoot,
    cwd: process.cwd(),
    version,
  };

  const argv = process.argv.slice(2);
  const first = argv[0];

  if (first === undefined || first === "-h" || first === "--help") {
    console.log(formatGlobalHelp(version));
    return;
  }

  if (first === "-v" || first === "--version") {
    console.log(version);
    return;
  }

  if (first === "help") {
    const targetName = argv[1];
    if (targetName === undefined) {
      console.log(formatGlobalHelp(version));
      return;
    }
    const target = findCommand(targetName);
    if (target === undefined) {
      console.error(`Unknown command "${targetName}". Run \`ctx --help\`.`);
      process.exitCode = 1;
      return;
    }
    console.log(formatCommandHelp(target));
    return;
  }

  const command = findCommand(first);
  if (command === undefined) {
    console.error(`Unknown command "${first}". Run \`ctx --help\`.`);
    process.exitCode = 1;
    return;
  }

  const subArgs = argv.slice(1);
  if (hasHelpFlag(subArgs)) {
    console.log(formatCommandHelp(command));
    return;
  }

  try {
    process.exitCode = await command.run(subArgs, ctx);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Error: ${message}`);
    process.exitCode = 1;
  }
}

void main();

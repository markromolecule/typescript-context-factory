#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";

import {
  checkPreExecuteGate,
  checkPrePlanGate,
  checkPreShipGate,
  formatGateResultCompact,
  type GateKind,
  type GateResult,
} from "./lib/gates/workflow-gates.ts";
import { parseMarkdownFrontmatter } from "./lib/parsers/frontmatter.ts";
import { pathExists } from "./lib/utils/fs.ts";
import { getStringField } from "./lib/utils/records.ts";

const HELP_TEXT = [
  "check-gates.ts — Deterministic pre-plan, pre-execute, and pre-ship workflow gate checks",
  "",
  "Usage:",
  "  node scripts/check-gates.ts --gate <pre-plan|pre-execute|pre-ship> [options]",
  "",
  "Options:",
  "  --gate <name>     Gate to run: pre-plan | pre-execute | pre-ship (required)",
  "  --context <path>  Path to CONTEXT.md (required for pre-plan)",
  "  --task <path>     Path to TASK.md (required for pre-execute; optional for pre-ship)",
  "  --base <ref>      Base Git ref/SHA for pre-ship commit audit (default: TASK.md base_commit or main)",
  "  --strict          Treat soft line-budget warnings as failing errors",
  "  --json            Output machine-readable JSON result",
  "  -h, --help        Show this help message",
].join("\n");

function readCurrentBranch(cwd: string): string | undefined {
  try {
    const out = execFileSync(
      "git",
      ["symbolic-ref", "--quiet", "--short", "HEAD"],
      {
        cwd,
        encoding: "utf8",
      },
    );
    const trimmed = out.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  } catch {
    return undefined;
  }
}

function readCommitSubjects(cwd: string, baseRef: string): string[] {
  try {
    const out = execFileSync(
      "git",
      ["log", "--format=%s", `${baseRef}..HEAD`],
      { cwd, encoding: "utf8" },
    );
    return out
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
  } catch {
    return [];
  }
}

function readChangedAndStagedFiles(cwd: string): string[] {
  const files = new Set<string>();
  for (const gitArgs of [
    ["diff", "--cached", "--name-only"],
    ["diff", "--name-only"],
    ["ls-files", "--others", "--exclude-standard"],
  ]) {
    try {
      const out = execFileSync("git", gitArgs, { cwd, encoding: "utf8" });
      for (const line of out.split("\n")) {
        const trimmed = line.trim();
        if (trimmed.length > 0) {
          files.add(trimmed);
        }
      }
    } catch {
      // Ignore if not in a git worktree (handled by branch check).
    }
  }
  return [...files].sort();
}

async function resolveBaseRef(
  cwd: string,
  explicitBase: string | undefined,
  taskPath: string | undefined,
): Promise<string> {
  if (explicitBase !== undefined && explicitBase.trim().length > 0) {
    return explicitBase.trim();
  }
  if (taskPath !== undefined) {
    const fullTaskPath = path.resolve(cwd, taskPath);
    if (await pathExists(fullTaskPath)) {
      const raw = await readFile(fullTaskPath, "utf8");
      const parsed = parseMarkdownFrontmatter(raw);
      if (parsed.hasFrontmatter) {
        const baseCommit = getStringField(parsed.data, "base_commit");
        if (baseCommit !== undefined && baseCommit.trim().length > 0) {
          return baseCommit.trim();
        }
        const targetBranch = getStringField(parsed.data, "target_branch");
        if (targetBranch !== undefined && targetBranch.trim().length > 0) {
          return targetBranch.trim();
        }
      }
    }
  }
  return "main";
}

function isGateKind(value: string): value is GateKind {
  return (
    value === "pre-plan" || value === "pre-execute" || value === "pre-ship"
  );
}

async function main(): Promise<void> {
  const rawArgs = process.argv.slice(2);
  const args = rawArgs[0] === "--" ? rawArgs.slice(1) : rawArgs;
  const { values } = parseArgs({
    args,
    options: {
      gate: { type: "string" },
      context: { type: "string" },
      task: { type: "string" },
      base: { type: "string" },
      strict: { type: "boolean", default: false },
      json: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: false,
  });

  if (values.help) {
    console.log(HELP_TEXT);
    return;
  }

  if (values.gate === undefined || !isGateKind(values.gate)) {
    throw new Error(
      `Missing or invalid --gate "${values.gate ?? ""}". Expected: pre-plan, pre-execute, or pre-ship.`,
    );
  }

  const cwd = process.cwd();
  let result: GateResult;

  if (values.gate === "pre-plan") {
    if (values.context === undefined || values.context.trim().length === 0) {
      throw new Error("--context <path> is required for --gate pre-plan.");
    }
    result = await checkPrePlanGate({
      cwd,
      contextPath: values.context,
      strict: values.strict,
    });
  } else if (values.gate === "pre-execute") {
    if (values.task === undefined || values.task.trim().length === 0) {
      throw new Error("--task <path> is required for --gate pre-execute.");
    }
    result = await checkPreExecuteGate({
      cwd,
      taskPath: values.task,
      currentBranch: readCurrentBranch(cwd),
      strict: values.strict,
    });
  } else {
    const baseRef = await resolveBaseRef(cwd, values.base, values.task);
    result = await checkPreShipGate({
      cwd,
      taskPath: values.task,
      currentBranch: readCurrentBranch(cwd),
      commitSubjects: readCommitSubjects(cwd, baseRef),
      stagedFiles: readChangedAndStagedFiles(cwd),
      strict: values.strict,
    });
  }

  if (values.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(formatGateResultCompact(result));
  }

  process.exitCode = result.passed ? 0 : 1;
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Error: ${message}`);
  process.exitCode = 1;
});

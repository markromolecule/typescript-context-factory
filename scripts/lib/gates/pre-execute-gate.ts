import { readFile } from "node:fs/promises";
import path from "node:path";

import { parseMarkdownFrontmatter } from "../parsers/frontmatter.ts";
import { pathExists, toPosixRelative } from "../utils/fs.ts";
import { getStringField } from "../utils/records.ts";
import {
  countLines,
  finalizeGateResult,
  LINE_BUDGETS,
  type GateFinding,
  type GateResult,
} from "./gate-helpers.ts";
import { PROTECTED_BRANCHES } from "./git-hygiene.ts";

export interface PreExecuteGateOptions {
  readonly cwd: string;
  readonly taskPath: string;
  readonly currentBranch: string | undefined;
  readonly strict?: boolean;
}

/**
 * Verifies pre-execute invariants: `TASK.md` exists, is approved (not `draft`),
 * declares `task_branch`, and active Git `HEAD` matches `task_branch` (never `main`/`master`).
 */
export async function checkPreExecuteGate(
  options: PreExecuteGateOptions,
): Promise<GateResult> {
  const errors: GateFinding[] = [];
  const warnings: GateFinding[] = [];
  const strict = options.strict ?? false;
  const fullTaskPath = path.resolve(options.cwd, options.taskPath);
  const relTaskPath = toPosixRelative(options.cwd, fullTaskPath);

  if (!(await pathExists(fullTaskPath))) {
    errors.push({
      code: "missing-task",
      filePath: relTaskPath,
      message: `TASK.md not found at "${relTaskPath}".`,
    });
    return finalizeGateResult("pre-execute", errors, warnings, strict);
  }

  const raw = await readFile(fullTaskPath, "utf8");
  const parsed = parseMarkdownFrontmatter(raw);
  if (!parsed.hasFrontmatter) {
    errors.push({
      code: "missing-frontmatter",
      filePath: relTaskPath,
      message: `Missing YAML frontmatter in "${relTaskPath}".`,
    });
    return finalizeGateResult("pre-execute", errors, warnings, strict);
  }

  const status = getStringField(parsed.data, "status");
  if (status !== "approved" && status !== "in-progress" && status !== "done") {
    errors.push({
      code: "task-not-approved",
      filePath: relTaskPath,
      message: `TASK.md status is "${status ?? "missing"}" (must be "approved" or "in-progress" before execution).`,
    });
  }

  const taskBranch = getStringField(parsed.data, "task_branch");
  if (taskBranch === undefined || taskBranch.trim().length === 0) {
    errors.push({
      code: "missing-task-branch",
      filePath: relTaskPath,
      message: `TASK.md is missing required "task_branch" frontmatter.`,
    });
  }

  if (
    options.currentBranch === undefined ||
    options.currentBranch.trim().length === 0
  ) {
    errors.push({
      code: "detached-head",
      message: "Git HEAD is detached; switch to the task branch first.",
    });
  } else if (PROTECTED_BRANCHES.has(options.currentBranch)) {
    errors.push({
      code: "protected-branch",
      message: `Refusing to execute on protected branch "${options.currentBranch}".`,
    });
  } else if (taskBranch !== undefined && options.currentBranch !== taskBranch) {
    errors.push({
      code: "branch-mismatch",
      filePath: relTaskPath,
      message: `Active branch "${options.currentBranch}" does not match TASK.md task_branch "${taskBranch}".`,
    });
  }

  const taskLines = countLines(raw);
  if (taskLines > LINE_BUDGETS.task) {
    warnings.push({
      code: "line-budget",
      filePath: relTaskPath,
      message: `TASK.md has ${taskLines} lines (budget: <= ${LINE_BUDGETS.task}).`,
    });
  }

  return finalizeGateResult("pre-execute", errors, warnings, strict);
}

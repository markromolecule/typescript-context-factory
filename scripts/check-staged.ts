import { spawnSync } from "node:child_process";

import { classifyStagedPaths } from "./lib/staged-checks.ts";
import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const rootDir = resolveFactoryRoot();
const stagedResult = spawnSync(
  "git",
  ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"],
  { cwd: rootDir, encoding: "utf8" },
);
if (stagedResult.status !== 0) {
  process.stderr.write(
    stagedResult.stderr || "Could not read staged file paths.\n",
  );
  process.exitCode = 1;
} else {
  const paths = stagedResult.stdout.split("\0").filter(Boolean);
  const checks = classifyStagedPaths(paths);
  if (checks.secretPaths.length > 0) {
    process.stderr.write(
      `Refusing staged secret-like filenames:\n${checks.secretPaths.map((filePath) => `  ${filePath}`).join("\n")}\n`,
    );
    process.exitCode = 1;
  } else {
    let checksPassed = true;
    if (checks.formatting.length > 0) {
      const formatResult = spawnSync(
        "pnpm",
        ["exec", "prettier", "--check", ...checks.formatting],
        { cwd: rootDir, stdio: "inherit" },
      );
      if (formatResult.status !== 0) {
        process.exitCode = formatResult.status ?? 1;
        checksPassed = false;
      }
    }
    if (checksPassed && checks.requiresStrictValidation) {
      const validationResult = spawnSync("pnpm", ["validate:strict"], {
        cwd: rootDir,
        stdio: "inherit",
      });
      if (validationResult.status !== 0)
        process.exitCode = validationResult.status ?? 1;
    }
  }
}

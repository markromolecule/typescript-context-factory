import { spawnSync } from "node:child_process";

import { resolveFactoryRoot } from "./lib/utils/paths.ts";

const rootDir = resolveFactoryRoot();
const result = spawnSync("git", ["config", "core.hooksPath", ".githooks"], {
  cwd: rootDir,
  encoding: "utf8",
});
if (result.status !== 0) {
  process.stderr.write(result.stderr || "Could not configure Git hooks.\n");
  process.exitCode = 1;
} else {
  const configured = spawnSync("git", ["config", "--get", "core.hooksPath"], {
    cwd: rootDir,
    encoding: "utf8",
  });
  if (configured.status !== 0) {
    process.stderr.write(
      configured.stderr || "Could not verify Git hooks configuration.\n",
    );
    process.exitCode = 1;
  }
  process.stdout.write(
    `Configured local core.hooksPath=${configured.stdout.trim()}\n`,
  );
}

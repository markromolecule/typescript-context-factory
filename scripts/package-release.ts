#!/usr/bin/env node
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";

import { FACTORY_LAYOUT } from "./lib/config/layout.ts";

const RELEASE_NAME = "typescript-context-factory";

function getReleaseTag(): string {
  const releaseTag = process.env.RELEASE_TAG?.trim();
  if (releaseTag === undefined || releaseTag.length === 0) {
    throw new Error("RELEASE_TAG must be set before packaging a release.");
  }
  if (!/^[A-Za-z0-9._-]+$/.test(releaseTag)) {
    throw new Error(`Invalid release tag "${releaseTag}".`);
  }
  return releaseTag;
}

async function main(): Promise<void> {
  const releaseTag = getReleaseTag();
  const archiveName = `${RELEASE_NAME}-${releaseTag}.tar.gz`;
  execFileSync("tar", ["-czf", archiveName, ...FACTORY_LAYOUT.releaseEntries], {
    stdio: "inherit",
  });

  const archiveBytes = await readFile(archiveName);
  const checksum = createHash("sha256").update(archiveBytes).digest("hex");
  await writeFile("SHA256SUMS.txt", `${checksum}  ${archiveName}\n`, "utf8");
  process.stdout.write(`Packaged ${archiveName}\n`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
});

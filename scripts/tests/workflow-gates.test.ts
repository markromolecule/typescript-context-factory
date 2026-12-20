import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";

import {
  checkPreExecuteGate,
  checkPrePlanGate,
  checkPreShipGate,
  isConventionalCommitSubject,
  isSecretFilename,
} from "../lib/gates/workflow-gates.ts";
import { classifyStagedPaths } from "../lib/staged-checks.ts";

test("isConventionalCommitSubject enforces rules/global/git-commit.md", () => {
  assert.equal(
    isConventionalCommitSubject("feat(scripts): add context resolver"),
    true,
  );
  assert.equal(
    isConventionalCommitSubject("docs: update ADR-0008 links"),
    true,
  );
  assert.equal(
    isConventionalCommitSubject("fix(api)!: reject invalid token"),
    true,
  );

  assert.equal(isConventionalCommitSubject("Feat/008 branch title"), false);
  assert.equal(isConventionalCommitSubject("feat: trailing period."), false);
  assert.equal(isConventionalCommitSubject("feat: Uppercase word"), false);
  assert.equal(isConventionalCommitSubject("style: unsupported type"), false);
  assert.equal(isConventionalCommitSubject(`feat: ${"a".repeat(70)}`), false);
});

test("isSecretFilename flags .env and private keys while allowing .env.example", () => {
  assert.equal(isSecretFilename(".env"), true);
  assert.equal(isSecretFilename("apps/api/.env.local"), true);
  assert.equal(isSecretFilename("certs/server.key"), true);
  assert.equal(isSecretFilename(".env.example"), false);
  assert.equal(isSecretFilename("src/config/env.ts"), false);
});

test("classifyStagedPaths selects format, strict-validation, and secret checks", () => {
  const checks = classifyStagedPaths([
    "docs/context/CONTEXT-MAP.md",
    "scripts/validate.ts",
    "images/mock.png",
    ".env.local",
  ]);

  assert.deepEqual(checks.formatting, [
    "docs/context/CONTEXT-MAP.md",
    "scripts/validate.ts",
  ]);
  assert.equal(checks.requiresStrictValidation, true);
  assert.deepEqual(checks.secretPaths, [".env.local"]);
});

test("ordinary non-content staged changes skip strict validation", () => {
  const checks = classifyStagedPaths([
    ".github/workflows/ci.yml",
    "package.json",
  ]);
  assert.equal(checks.requiresStrictValidation, false);
  assert.deepEqual(checks.formatting, [
    ".github/workflows/ci.yml",
    "package.json",
  ]);
});

test("checkPrePlanGate blocks pending grill_status and warns on soft line budgets unless strict", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-gates-"));
  try {
    const draftPath = path.join(tempDir, "CONTEXT-draft.md");
    await writeFile(
      draftPath,
      "---\nstatus: ready\ngrill_status: pending\n---\n# Brief\n",
      "utf8",
    );
    const failed = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: draftPath,
    });
    assert.equal(failed.passed, false);
    assert.ok(failed.errors.some((e) => e.code === "grill-pending"));

    const longReadyPath = path.join(tempDir, "CONTEXT-long.md");
    const filler = Array.from({ length: 125 }, (_, i) => `line ${i}`).join(
      "\n",
    );
    await writeFile(
      longReadyPath,
      `---\nstatus: ready\ngrill_status: completed\n---\n${filler}\n`,
      "utf8",
    );

    const warnOnly = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: longReadyPath,
      strict: false,
    });
    assert.equal(warnOnly.passed, true);
    assert.equal(warnOnly.warnings.length, 1);

    const strictFail = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: longReadyPath,
      strict: true,
    });
    assert.equal(strictFail.passed, false);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate and checkPreShipGate enforce branch isolation, commits, and secrets", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-exec-"));
  try {
    const taskPath = path.join(tempDir, "TASK.md");
    await writeFile(
      taskPath,
      "---\nstatus: approved\ntask_branch: feat/008-test\n---\n# Task\n",
      "utf8",
    );

    const onMain = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "main",
    });
    assert.equal(onMain.passed, false);

    const validExec = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/008-test",
    });
    assert.equal(validExec.passed, true);

    const badShip = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/008-test",
      commitSubjects: ["bad commit message"],
      stagedFiles: [".env.local"],
    });
    assert.equal(badShip.passed, false);
    assert.equal(badShip.errors.length, 2);

    const goodShip = await checkPreShipGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/008-test",
      commitSubjects: ["feat(scripts): add deterministic gates"],
      stagedFiles: ["scripts/check-gates.ts", ".env.example"],
    });
    assert.equal(goodShip.passed, true);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPrePlanGate blocks proposed or missing linked ADRs and allows user-opted-out", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-adr-gate-"));
  try {
    const adrPath = path.join(tempDir, "ADR-0001-fork.md");
    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: proposed\n---\n# ADR\n",
      "utf8",
    );
    const ctxPath = path.join(tempDir, "CONTEXT.md");
    await writeFile(
      ctxPath,
      "---\nstatus: ready\ngrill_status: user-opted-out\n---\n- [ADR](./ADR-0001-fork.md)\n",
      "utf8",
    );

    const proposedRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: ctxPath,
    });
    assert.equal(proposedRes.passed, false);
    assert.ok(proposedRes.errors.some((e) => e.code === "adr-not-accepted"));

    await writeFile(
      adrPath,
      "---\nid: ADR-0001\nstatus: accepted\n---\n# ADR\n",
      "utf8",
    );
    const acceptedRes = await checkPrePlanGate({
      cwd: tempDir,
      contextPath: ctxPath,
    });
    assert.equal(acceptedRes.passed, true);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("checkPreExecuteGate blocks draft TASK.md and detached HEAD", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "cf-draft-"));
  try {
    const taskPath = path.join(tempDir, "TASK.md");
    await writeFile(
      taskPath,
      "---\nstatus: draft\ntask_branch: feat/008-test\n---\n# Task\n",
      "utf8",
    );

    const draftRes = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: "feat/008-test",
    });
    assert.equal(draftRes.passed, false);
    assert.ok(draftRes.errors.some((e) => e.code === "task-not-approved"));

    const detachedRes = await checkPreExecuteGate({
      cwd: tempDir,
      taskPath,
      currentBranch: undefined,
    });
    assert.equal(detachedRes.passed, false);
    assert.ok(detachedRes.errors.some((e) => e.code === "detached-head"));
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";

import { resolveContextForFiles } from "../lib/routing/context-resolver.ts";
import { matchesGlob } from "../lib/routing/glob.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";

test("matchesGlob handles **, *, ?, and brace alternatives", () => {
  assert.equal(
    matchesGlob("src/orders/order.service.ts", "**/*.service.ts"),
    true,
  );
  assert.equal(matchesGlob("order.service.ts", "**/*.service.ts"), true);
  assert.equal(
    matchesGlob("src/orders/order.controller.ts", "**/*.service.ts"),
    false,
  );
  assert.equal(
    matchesGlob(".github/workflows/ci.yml", ".github/workflows/**"),
    true,
  );
  assert.equal(matchesGlob("src/app/page.tsx", "src/**/*.{ts,tsx}"), true);
});

test("resolveContextForFiles routes service + prisma files to layer rules, core rules, and db-agent", async () => {
  const factoryRoot = resolveFactoryRoot();
  const resolved = await resolveContextForFiles({
    factoryRoot,
    files: ["src/orders/order.service.ts", "prisma/schema.prisma"],
  });

  assert.ok(resolved.rules.includes(".rules/typescript/api/service-layer.md"));
  assert.ok(resolved.rules.includes(".rules/typescript/database/schema-db.md"));
  assert.ok(resolved.rules.includes(".rules/typescript/common/type-safety.md"));
  assert.ok(!resolved.rules.includes(".rules/typescript/ui/frontend.md"));
  assert.ok(
    resolved.principles.includes(".principles/single-responsibility.md"),
  );
  assert.deepEqual(resolved.specialists, [".agents/db-agent/AGENT.md"]);
});

test("resolveContextForFiles routes UI + GitHub workflow files to ui-ux-agent and devops-agent", async () => {
  const factoryRoot = resolveFactoryRoot();
  const resolved = await resolveContextForFiles({
    factoryRoot,
    files: ["src/components/Button.tsx", ".github/workflows/ci.yml"],
    includeAlways: false,
  });

  assert.ok(resolved.rules.includes(".rules/typescript/ui/frontend.md"));
  assert.deepEqual(resolved.specialists, [
    ".agents/devops-agent/AGENT.md",
    ".agents/ui-ux-agent/AGENT.md",
  ]);
});

test("resolveContextForFiles prefixes paths cleanly when invoked from a parent host repo", async () => {
  const factoryRoot = resolveFactoryRoot();
  const fakeHostParent = path.dirname(factoryRoot);
  const folderName = path.basename(factoryRoot);

  const resolved = await resolveContextForFiles({
    factoryRoot,
    cwd: fakeHostParent,
    files: ["src/orders/order.service.ts"],
    includeAlways: false,
  });

  assert.ok(
    resolved.rules.includes(
      `${folderName}/.rules/typescript/api/service-layer.md`,
    ),
  );
});

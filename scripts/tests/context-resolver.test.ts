import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import test from "node:test";

import {
  formatResolvedContextCompact,
  resolveContextForFiles,
} from "../lib/routing/context-resolver.ts";
import { matchesGlob } from "../lib/routing/glob.ts";
import { resolveFactoryRoot } from "../lib/utils/paths.ts";
import { getStringField, getStringListField } from "../lib/utils/records.ts";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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
  assert.ok(
    (
      resolved.ruleDescriptions[
        `${folderName}/.rules/typescript/api/service-layer.md`
      ] ?? ""
    ).length > 0,
  );
});

test("resolveContextForFiles matches Turborepo monorepo paths across apps/* and packages/*", async () => {
  const factoryRoot = resolveFactoryRoot();
  const resolved = await resolveContextForFiles({
    factoryRoot,
    files: [
      "apps/api/src/modules/orders/create-order.controller.ts",
      "apps/web/app/api/health/route.ts",
      "packages/db/prisma/schema.prisma",
      "apps/web/src/hooks/use-order-query.ts",
      "packages/ui/src/components/OrderCard.tsx",
    ],
    includeAlways: false,
  });

  assert.ok(
    resolved.rules.includes(".rules/typescript/api/module-architecture.md"),
  );
  assert.ok(
    resolved.rules.includes(".rules/typescript/api/dto-and-serialization.md"),
  );
  assert.ok(
    resolved.rules.includes(".rules/typescript/api/controllers-and-routes.md"),
  );
  assert.ok(resolved.rules.includes(".rules/typescript/database/schema-db.md"));
  assert.ok(resolved.rules.includes(".rules/typescript/hooks/query-hooks.md"));
  assert.ok(
    resolved.rules.includes(".rules/typescript/common/project-structure.md"),
  );
  assert.ok(resolved.rules.includes(".rules/typescript/ui/frontend.md"));
  assert.deepEqual(resolved.specialists, [
    ".agents/db-agent/AGENT.md",
    ".agents/ui-ux-agent/AGENT.md",
  ]);
});

test("resolveContextForFiles resolves pre-file layers by domain shortcut and granular layer", async () => {
  const factoryRoot = resolveFactoryRoot();
  const fullStack = await resolveContextForFiles({
    factoryRoot,
    files: [],
    layers: ["UI", "api", "database"],
  });

  assert.deepEqual(fullStack.layers, ["api", "database", "ui"]);
  assert.ok(fullStack.rules.includes(".rules/typescript/ui/frontend.md"));
  assert.ok(
    fullStack.rules.includes(".rules/typescript/api/module-architecture.md"),
  );
  assert.ok(fullStack.rules.includes(".rules/typescript/api/service-layer.md"));
  assert.ok(
    fullStack.rules.includes(".rules/typescript/database/schema-db.md"),
  );
  assert.ok(
    fullStack.rules.includes(".rules/typescript/common/type-safety.md"),
  );
  assert.deepEqual(fullStack.specialists, [
    ".agents/db-agent/AGENT.md",
    ".agents/ui-ux-agent/AGENT.md",
  ]);

  const apiOnlyNoAlways = await resolveContextForFiles({
    factoryRoot,
    files: [],
    layers: ["api"],
    includeAlways: false,
  });

  assert.ok(
    apiOnlyNoAlways.rules.includes(".rules/typescript/api/service-layer.md"),
  );
  assert.ok(
    !apiOnlyNoAlways.rules.includes(".rules/typescript/common/type-safety.md"),
  );
  assert.deepEqual(apiOnlyNoAlways.specialists, []);

  const controllersOnly = await resolveContextForFiles({
    factoryRoot,
    files: [],
    layers: ["controllers"],
    includeAlways: false,
  });
  assert.ok(
    controllersOnly.rules.includes(
      ".rules/typescript/api/controllers-and-routes.md",
    ),
  );
  assert.ok(
    !controllersOnly.rules.includes(".rules/typescript/api/service-layer.md"),
  );
});

test("resolveContextForFiles rejects unknown layer tokens with valid choices", async () => {
  const factoryRoot = resolveFactoryRoot();
  await assert.rejects(
    () =>
      resolveContextForFiles({
        factoryRoot,
        files: [],
        layers: ["api", "nonexistent-layer"],
      }),
    /Unknown layer\(s\): nonexistent-layer\. Valid layers: /,
  );
});

test("resolveContextForFiles unions files and layers and formats compact rule descriptions", async () => {
  const factoryRoot = resolveFactoryRoot();
  const resolved = await resolveContextForFiles({
    factoryRoot,
    files: [".github/workflows/ci.yml"],
    layers: ["api"],
  });

  assert.ok(resolved.rules.includes(".rules/typescript/api/service-layer.md"));
  assert.ok(resolved.rules.includes(".rules/typescript/common/type-safety.md"));
  assert.deepEqual(resolved.specialists, [".agents/devops-agent/AGENT.md"]);

  const compact = formatResolvedContextCompact(resolved);
  assert.match(compact, /- \.rules\/typescript\/api\/service-layer\.md — .+/);
  assert.match(compact, /- \.rules\/typescript\/common\/type-safety\.md — .+/);
});

test("non-backend tests/ folders (e.g. scripts/tests/) do not falsely trigger database rules or db-agent", async () => {
  const factoryRoot = resolveFactoryRoot();
  const resolved = await resolveContextForFiles({
    factoryRoot,
    files: ["scripts/tests/context-resolver.test.ts"],
  });

  assert.ok(
    !resolved.rules.includes(
      ".rules/typescript/database/testing-data-access-layer.md",
    ),
  );
  assert.ok(!resolved.rules.includes(".rules/typescript/api/testing.md"));
  assert.deepEqual(resolved.specialists, []);
});

test("resolve-context.ts CLI handles --layers --json and exits non-zero on unknown layers", () => {
  const factoryRoot = resolveFactoryRoot();
  const cliPath = path.join(factoryRoot, "scripts/resolve-context.ts");

  const jsonOut = execFileSync(
    process.execPath,
    [cliPath, "--layers", "ui,database", "--json"],
    { cwd: factoryRoot, encoding: "utf8" },
  );
  const parsed: unknown = JSON.parse(jsonOut);
  assert.ok(isRecord(parsed));
  assert.deepEqual(getStringListField(parsed, "layers"), ["database", "ui"]);

  const rules = getStringListField(parsed, "rules");
  assert.ok(rules.includes(".rules/typescript/ui/frontend.md"));
  assert.ok(rules.includes(".rules/typescript/database/schema-db.md"));

  const descriptions = parsed["ruleDescriptions"];
  assert.ok(isRecord(descriptions));
  assert.ok(
    (getStringField(descriptions, ".rules/typescript/ui/frontend.md") ?? "")
      .length > 0,
  );
  assert.deepEqual(getStringListField(parsed, "specialists"), [
    ".agents/db-agent/AGENT.md",
    ".agents/ui-ux-agent/AGENT.md",
  ]);

  assert.throws(() => {
    execFileSync(process.execPath, [cliPath, "--layers", "bogus-layer"], {
      cwd: factoryRoot,
      encoding: "utf8",
      stdio: "pipe",
    });
  }, /Unknown layer\(s\): bogus-layer/);
});

test("resolveContextForFiles lazy-loads monorepo-turborepo.md on Turborepo files/layer and skips single-app files", async () => {
  const factoryRoot = resolveFactoryRoot();
  const monorepoRule = ".rules/typescript/common/monorepo-turborepo.md";

  for (const file of [
    "turbo.json",
    "pnpm-workspace.yaml",
    "packages/shared/src/schemas/order.ts",
    "packages/shared/package.json",
    "apps/web/package.json",
  ]) {
    const resolved = await resolveContextForFiles({
      factoryRoot,
      files: [file],
      includeAlways: false,
    });
    assert.ok(
      resolved.rules.includes(monorepoRule),
      `Expected ${monorepoRule} to match "${file}"`,
    );
  }

  const byLayer = await resolveContextForFiles({
    factoryRoot,
    files: [],
    layers: ["monorepo"],
    includeAlways: false,
  });
  assert.deepEqual(byLayer.rules, [monorepoRule]);
  assert.ok(
    byLayer.principles.includes(".principles/single-responsibility.md"),
  );
  assert.ok(byLayer.principles.includes(".principles/dependency-inversion.md"));
  assert.ok(
    byLayer.principles.includes(".principles/law-of-demeter-tell-dont-ask.md"),
  );
  assert.ok(byLayer.principles.includes(".principles/kiss.md"));

  const singleApp = await resolveContextForFiles({
    factoryRoot,
    files: ["src/index.ts", "src/features/orders/order.service.ts"],
    includeAlways: true,
  });
  assert.ok(
    !singleApp.rules.includes(monorepoRule),
    `Expected single-app files NOT to load ${monorepoRule}`,
  );
});

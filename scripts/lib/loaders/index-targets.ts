import path from "node:path";

import { FACTORY_LAYOUT } from "../config/layout.ts";
import {
  listAgentSpecFiles,
  listEvalJsonFiles,
  listFlatMarkdownFiles,
  listImmediateSubdirectories,
  listSkillFiles,
} from "./document-discovery.ts";
import { pathExists, toPosixRelative, walkFiles } from "../utils/fs.ts";

/** Returns the canonical target paths covered by each repository index. */
export async function collectIndexTargets(
  rootDir: string,
): Promise<ReadonlyMap<string, readonly string[]>> {
  const roots = FACTORY_LAYOUT.roots;
  const targetsByIndex = new Map<string, string[]>();
  const add = (indexPath: string, targets: readonly string[]): void => {
    targetsByIndex.set(indexPath, [...new Set(targets)].sort());
  };

  add(roots.readme, [
    roots.agents,
    roots.evals,
    roots.github,
    roots.principles,
    roots.rules,
    roots.skills,
    roots.templates,
    roots.docs,
    `${roots.docs}/guide`,
    roots.schemas,
    roots.scripts,
  ]);

  const agentFiles = await listAgentSpecFiles(
    path.resolve(rootDir, roots.agents),
  );
  add(
    `${roots.agents}/README.md`,
    agentFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const evalFiles = await listEvalJsonFiles(path.resolve(rootDir, roots.evals));
  add(
    `${roots.evals}/README.md`,
    evalFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const workflowFiles = await walkFiles(
    path.resolve(rootDir, roots.github, "workflows"),
    (name) => name.endsWith(".yml") || name.endsWith(".yaml"),
  );
  const actionFiles = await walkFiles(
    path.resolve(rootDir, roots.github, "actions"),
    (name) => name === "action.yml" || name === "action.yaml",
  );
  const githubTargets = [...workflowFiles, ...actionFiles].map((filePath) =>
    toPosixRelative(rootDir, filePath),
  );
  const dependabotPath = path.resolve(rootDir, roots.github, "dependabot.yaml");
  if (await pathExists(dependabotPath)) {
    githubTargets.push(`${roots.github}/dependabot.yaml`);
  }
  add(`${roots.github}/README.md`, githubTargets);

  const principleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.principles),
  );
  add(
    `${roots.principles}/README.md`,
    principleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  add(`${roots.rules}/README.md`, [
    roots.principles,
    `${roots.rules}/global`,
    `${roots.rules}/typescript`,
  ]);
  const globalRuleFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.rules, "global"),
  );
  add(
    `${roots.rules}/global/README.md`,
    globalRuleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const ruleDomains = await listImmediateSubdirectories(
    path.resolve(rootDir, roots.rules, "typescript"),
  );
  add(
    `${roots.rules}/typescript/README.md`,
    ruleDomains.map((domain) => `${roots.rules}/typescript/${domain}`),
  );
  for (const domain of ruleDomains) {
    const ruleFiles = await listFlatMarkdownFiles(
      path.resolve(rootDir, roots.rules, "typescript", domain),
    );
    add(
      `${roots.rules}/typescript/${domain}/README.md`,
      ruleFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }

  const skillCategories = await listImmediateSubdirectories(
    path.resolve(rootDir, roots.skills),
  );
  const allSkillFiles = await listSkillFiles(
    path.resolve(rootDir, roots.skills),
  );
  add(`${roots.skills}/README.md`, [
    ...skillCategories.map((category) => `${roots.skills}/${category}`),
    ...allSkillFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  ]);
  for (const category of skillCategories) {
    const skillFiles = await listSkillFiles(
      path.resolve(rootDir, roots.skills, category),
    );
    add(
      `${roots.skills}/${category}/README.md`,
      skillFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
    );
  }

  const templateFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.templates),
  );
  add(
    `${roots.templates}/README.md`,
    templateFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const schemaFiles = await walkFiles(
    path.resolve(rootDir, roots.schemas),
    (name) => name.endsWith(".schema.json"),
  );
  add(
    `${roots.schemas}/README.md`,
    schemaFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  const scriptFiles = await walkFiles(
    path.resolve(rootDir, roots.scripts),
    (name) => name.endsWith(".ts"),
  );
  add(
    `${roots.scripts}/README.md`,
    scriptFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  add(`${roots.docs}/README.md`, [
    `${roots.docs}/adr`,
    `${roots.docs}/context`,
    `${roots.docs}/guide`,
    `${roots.docs}/tasks`,
  ]);
  const adrFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.docs, "adr"),
  );
  add(
    `${roots.docs}/adr/README.md`,
    adrFiles
      .map((filePath) => toPosixRelative(rootDir, filePath))
      .filter((filePath) => path.basename(filePath).startsWith("ADR-")),
  );
  const taskFiles = await walkFiles(
    path.resolve(rootDir, roots.docs, "tasks"),
    (name) => name === "TASK.md",
  );
  add(
    `${roots.docs}/tasks/README.md`,
    taskFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );
  const contextIndexTargets = [`${roots.docs}/context/CONTEXT-MAP.md`];
  if (
    await pathExists(path.resolve(rootDir, roots.docs, "context", "ARCHIVE.md"))
  ) {
    contextIndexTargets.push(`${roots.docs}/context/ARCHIVE.md`);
  }
  add(`${roots.docs}/context/README.md`, contextIndexTargets);
  const guideFiles = await listFlatMarkdownFiles(
    path.resolve(rootDir, roots.docs, "guide"),
  );
  add(
    `${roots.docs}/guide/README.md`,
    guideFiles.map((filePath) => toPosixRelative(rootDir, filePath)),
  );

  return targetsByIndex;
}

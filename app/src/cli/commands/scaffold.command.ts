import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import {
  pathExists,
  slugify,
  todayIsoDate,
  toPosixRelative,
} from "../../utils/fs.js";
import type { CliCommand, CliContext } from "../types.js";

/**
 * Scans `dirPath` for entries matching `pattern` (whose first capture group is
 * a sequence number) and returns the next zero-padded identifier.
 */
async function nextSequenceNumber(
  dirPath: string,
  pattern: RegExp,
  padWidth: number,
): Promise<string> {
  if (!(await pathExists(dirPath))) {
    return "1".padStart(padWidth, "0");
  }
  const entries = await readdir(dirPath);
  let maxNum = 0;

  for (const name of entries) {
    const match = pattern.exec(name);
    const numStr = match?.[1];
    if (numStr !== undefined) {
      const parsed = Number.parseInt(numStr, 10);
      if (parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }

  return String(maxNum + 1).padStart(padWidth, "0");
}

/**
 * Writes a newly scaffolded file without overwriting existing files.
 */
async function writeNewFile(
  fullPath: string,
  content: string,
  cwd: string,
): Promise<void> {
  if (await pathExists(fullPath)) {
    throw new Error(`File already exists: ${toPosixRelative(cwd, fullPath)}`);
  }
  await mkdir(path.dirname(fullPath), { recursive: true });
  await writeFile(fullPath, content, "utf8");
  console.log(`Created ${toPosixRelative(cwd, fullPath)}`);
}

/**
 * Loads a Markdown template from `<factoryRoot>/.templates/`.
 */
async function readTemplate(
  factoryRoot: string,
  fileName: string,
): Promise<string> {
  return readFile(path.join(factoryRoot, ".templates", fileName), "utf8");
}

/** Scaffolds `docs/context/CONTEXT-MAP.md` (if absent) and `<slug>-<date>/CONTEXT.md`. */
async function scaffoldContext(
  ctx: CliContext,
  rawName: string,
  slug: string,
  date: string,
): Promise<void> {
  const mapPath = path.join(ctx.cwd, "docs", "context", "CONTEXT-MAP.md");
  if (!(await pathExists(mapPath))) {
    const mapTemplate = (await readTemplate(ctx.factoryRoot, "CONTEXT-MAP.md"))
      .replaceAll("YYYY-MM-DD", date)
      .replaceAll("<feature>", slug)
      .replaceAll("<date>", date);
    await writeNewFile(mapPath, mapTemplate, ctx.cwd);
  }

  const contextPath = path.join(
    ctx.cwd,
    "docs",
    "context",
    `${slug}-${date}`,
    "CONTEXT.md",
  );
  const contextTemplate = (await readTemplate(ctx.factoryRoot, "CONTEXT.md"))
    .replaceAll("YYYY-MM-DD", date)
    .replaceAll("<feature-slug>", slug)
    .replaceAll("<Feature Name>", rawName);
  await writeNewFile(contextPath, contextTemplate, ctx.cwd);
}

/** Scaffolds the next sequential `docs/adr/ADR-NNNN-<slug>.md` record. */
async function scaffoldAdr(
  ctx: CliContext,
  rawName: string,
  slug: string,
  date: string,
): Promise<void> {
  const adrDir = path.join(ctx.cwd, "docs", "adr");
  const nextId = await nextSequenceNumber(adrDir, /^ADR-(\d{4})-/i, 4);
  const adrPath = path.join(adrDir, `ADR-${nextId}-${slug}.md`);
  const adrTemplate = (await readTemplate(ctx.factoryRoot, "ADR.md"))
    .replaceAll("ADR-NNNN", `ADR-${nextId}`)
    .replaceAll("YYYY-MM-DD", date)
    .replaceAll("<Short Decision Title>", rawName);
  await writeNewFile(adrPath, adrTemplate, ctx.cwd);
}

/** Scaffolds the next numbered `docs/tasks/<NNN>-<slug>-<date>/` folder with `TASK.md` and Phase 01. */
async function scaffoldTask(
  ctx: CliContext,
  rawName: string,
  slug: string,
  date: string,
): Promise<void> {
  const tasksDir = path.join(ctx.cwd, "docs", "tasks");
  const nextNum = await nextSequenceNumber(tasksDir, /^(\d{3})-/, 3);
  const taskDir = path.join(tasksDir, `${nextNum}-${slug}-${date}`);
  const taskBranch = `feat/${nextNum}-${slug}`;

  const taskTemplate = (await readTemplate(ctx.factoryRoot, "TASK.md"))
    .replaceAll("{{title}}", rawName)
    .replaceAll("{{task_id}}", nextNum)
    .replaceAll("{{date}}", date)
    .replaceAll("{{target_branch}}", "main")
    .replaceAll("{{task_branch}}", taskBranch)
    .replaceAll("{{base_commit}}", "HEAD")
    .replaceAll(
      "{{context_brief_path}}",
      `../../context/${slug}-${date}/CONTEXT.md`,
    );
  await writeNewFile(path.join(taskDir, "TASK.md"), taskTemplate, ctx.cwd);

  const phaseTemplate = (await readTemplate(ctx.factoryRoot, "PHASE.md"))
    .replaceAll("{{title}}", "Core Implementation")
    .replaceAll("{{phase_number}}", "01")
    .replaceAll("{{task_branch}}", taskBranch)
    .replaceAll("{{base_commit}}", "HEAD")
    .replaceAll("{{date}}", date);
  await writeNewFile(
    path.join(taskDir, "01-core-implementation.md"),
    phaseTemplate,
    ctx.cwd,
  );
}

/** Scaffolds `docs/context/<feature-dir>/docs/glossary.md` from `.templates/GLOSSARY.md`. */
async function scaffoldGlossary(
  ctx: CliContext,
  rawName: string,
  slug: string,
  date: string,
): Promise<void> {
  const glossaryPath = path.join(
    ctx.cwd,
    "docs",
    "context",
    rawName,
    "docs",
    "glossary.md",
  );
  const glossaryTemplate = (await readTemplate(ctx.factoryRoot, "GLOSSARY.md"))
    .replaceAll("YYYY-MM-DD", date)
    .replaceAll("<feature-slug>", slug)
    .replaceAll("<Feature Name>", rawName);
  await writeNewFile(glossaryPath, glossaryTemplate, ctx.cwd);
}

/** Scaffolds repo-root `DESIGN.md` from `.templates/DESIGN.md`. */
async function scaffoldDesign(
  ctx: CliContext,
  rawName: string,
  slug: string,
  date: string,
): Promise<void> {
  const designPath = path.join(ctx.cwd, "DESIGN.md");
  const designTemplate = (await readTemplate(ctx.factoryRoot, "DESIGN.md"))
    .replaceAll("{{project_name}}", rawName)
    .replaceAll("{{project_slug}}", slug)
    .replaceAll("{{date}}", date)
    .replaceAll("YYYY-MM-DD", date);
  await writeNewFile(designPath, designTemplate, ctx.cwd);
}

/**
 * CLI command (`ctx scaffold`) that stamps context, ADR, task, glossary, or
 * design system documents from `.templates/` into the current project in zero LLM tokens.
 */
export const scaffoldCommand: CliCommand = {
  name: "scaffold",
  summary:
    "Create context, adr, task, glossary, or design files from .templates/",
  usage: "scaffold <context|adr|task|glossary|design> <name>",
  details: [
    "Subcommands:",
    "  context <feature>       Create docs/context/CONTEXT-MAP.md (if missing) & <feature>-<date>/CONTEXT.md",
    "  adr <title>             Create next numbered docs/adr/ADR-NNNN-<slug>.md",
    "  task <feature>          Create next numbered docs/tasks/<NNN>-<feature>-<date>/TASK.md & 01-phase.md",
    "  glossary <feature-dir>  Create docs/context/<feature-dir>/docs/glossary.md",
    "  design <project>        Create repo-root DESIGN.md from .templates/DESIGN.md",
    "",
    "Examples:",
    "  ctx scaffold context order-webhooks",
    "  ctx scaffold adr webhook-queue",
    "  ctx scaffold task order-webhooks",
    "  ctx scaffold design acme-web",
  ].join("\n"),

  async run(args: readonly string[], ctx: CliContext): Promise<number> {
    const kind = args[0]?.toLowerCase();
    const rawName = args.slice(1).join(" ").trim();

    if (kind === undefined || rawName.length === 0) {
      console.error(
        "Usage: ctx scaffold <context|adr|task|glossary|design> <name>",
      );
      return 1;
    }

    const slug = slugify(rawName);
    if (slug.length === 0) {
      console.error(
        `Invalid name "${rawName}". Provide alphanumeric characters.`,
      );
      return 1;
    }

    const date = todayIsoDate();

    switch (kind) {
      case "context":
        await scaffoldContext(ctx, rawName, slug, date);
        return 0;
      case "adr":
        await scaffoldAdr(ctx, rawName, slug, date);
        return 0;
      case "task":
        await scaffoldTask(ctx, rawName, slug, date);
        return 0;
      case "glossary":
        await scaffoldGlossary(ctx, rawName, slug, date);
        return 0;
      case "design":
        await scaffoldDesign(ctx, rawName, slug, date);
        return 0;
      default:
        console.error(
          `Unknown scaffold kind "${kind}". Use: context, adr, task, glossary, or design.`,
        );
        return 1;
    }
  },
};

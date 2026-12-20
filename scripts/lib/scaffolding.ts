import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

import { FACTORY_LAYOUT } from "./config/layout.ts";
import { pathExists } from "./utils/fs.ts";

export type ArtifactKind = "skill" | "rule" | "agent" | "principle" | "adr";

export interface ScaffoldOptions {
  readonly rootDir: string;
  readonly kind: ArtifactKind;
  readonly slug: string;
  readonly domain?: string;
  readonly date?: string;
}

export interface ScaffoldResult {
  readonly createdPaths: readonly string[];
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(" ");
}

function validateSlug(slug: string, field = "name"): void {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(
      `${field} must be lowercase kebab-case (received "${slug}").`,
    );
  }
}

async function nextAdrId(adrDir: string): Promise<string> {
  const names = await readdir(adrDir).catch(() => [] as string[]);
  const ids = names.flatMap((name) => {
    const match = /^ADR-(\d{4})-/.exec(name);
    return match?.[1] ? [Number(match[1])] : [];
  });
  const next = Math.max(0, ...ids) + 1;
  return `ADR-${String(next).padStart(4, "0")}`;
}

async function makeFiles(
  rootDir: string,
  files: ReadonlyMap<string, string>,
): Promise<ScaffoldResult> {
  const absolutePaths = [...files.keys()].map((filePath) =>
    path.resolve(rootDir, filePath),
  );
  for (const filePath of absolutePaths) {
    if (await pathExists(filePath)) {
      throw new Error(
        `Refusing to overwrite existing path: ${path.relative(rootDir, filePath)}`,
      );
    }
  }

  const created: string[] = [];
  try {
    for (const [relativePath, contents] of files) {
      const absolutePath = path.resolve(rootDir, relativePath);
      await mkdir(path.dirname(absolutePath), { recursive: true });
      await writeFile(absolutePath, contents, { encoding: "utf8", flag: "wx" });
      created.push(absolutePath);
    }
  } catch (error: unknown) {
    await Promise.all(created.map((filePath) => rm(filePath, { force: true })));
    throw error;
  }
  return { createdPaths: [...files.keys()] };
}

/** Creates one supported artifact and its required companion files. */
export async function scaffoldArtifact(
  options: ScaffoldOptions,
): Promise<ScaffoldResult> {
  const { rootDir, kind, slug } = options;
  validateSlug(slug);
  const title = titleFromSlug(slug);
  const date = options.date ?? new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`date must use YYYY-MM-DD format (received "${date}").`);
  }
  const roots = FACTORY_LAYOUT.roots;
  const files = new Map<string, string>();

  if (kind === "skill") {
    const base = `${roots.skills}/productivity/${slug}`;
    files.set(
      `${base}/SKILL.md`,
      `---\nname: ${slug}\ndescription: TODO: Describe when to use this skill.\ntags: [${slug}]\n---\n\n# ${title}\n\n## Workflow\n\n- TODO: Define the skill workflow.\n`,
    );
    files.set(
      `${base}/agents/openai.yaml`,
      `interface:\n  display_name: "${title}"\n  short_description: "TODO: Describe this skill in one short sentence."\n  default_prompt: "Use $${slug} to TODO: describe the requested workflow."\n`,
    );
  } else if (kind === "rule") {
    if (options.domain !== undefined) validateSlug(options.domain, "domain");
    const isTypeScript = options.domain !== undefined;
    const base = isTypeScript
      ? `${roots.rules}/typescript/${options.domain}`
      : `${roots.rules}/global`;
    const principles = isTypeScript
      ? 'principles: ["principles/kiss.md"]\n'
      : "";
    files.set(
      `${base}/${slug}.md`,
      `---\nname: ${slug}\ndescription: TODO: Describe the rule.\nscope: TODO: State the scope.\nappliesTo: ["**/*"]\nlayers: ["common"]\n${principles}alwaysApply: false\n---\n\n# ${title}\n\nTODO: Document the rule and its actionable directives.\n`,
    );
  } else if (kind === "agent") {
    const base = `${roots.agents}/${slug}`;
    files.set(
      `${base}/AGENT.md`,
      `---\nname: ${slug}\ntitle: "${title}"\nrole: "TODO: Define the agent role."\ndescription: "TODO: Describe when this agent should be consulted."\nskills: []\nconsultedSkills: []\nrules: []\ntags: [${slug}]\n---\n\n# ${title}\n\nTODO: Add role guidance and boundaries.\n`,
    );
    files.set(
      `${base}/prompts/system-prompt.md`,
      `# ${title} System Prompt\n\nTODO: Define the agent's responsibilities, constraints, and output expectations.\n`,
    );
    files.set(
      `${base}/prompts/subagent-invocation.md`,
      `# ${title} Subagent Invocation\n\nTODO: Define the concise delegation prompt and required handoff.\n`,
    );
  } else if (kind === "principle") {
    files.set(
      `${roots.principles}/${slug}.md`,
      `---\nid: factory.${slug}\ntitle: "${title}"\ntype: concept\nstatus: draft\nscope: [software-architecture]\nowner: TODO\nauthority: canonical\ncreated: ${date}\nlastVerified: ${date}\nreviewAfter: ${date}\nsources: ["TODO: Add an authoritative source."]\ntags: [${slug}]\n---\n\n# ${title}\n\nTODO: State the principle and explain its practical implications.\n\n## Cross-References\n\n- TODO: Link related rules and principles.\n`,
    );
  } else {
    const adrDir = path.resolve(rootDir, roots.docs, "adr");
    const adrId = await nextAdrId(adrDir);
    const adrPath = `${roots.docs}/adr/${adrId}-${slug}.md`;
    const template = path.resolve(rootDir, roots.templates, "ADR.md");
    const adr = (await readFile(template, "utf8"))
      .replaceAll("ADR-NNNN", adrId)
      .replaceAll("<Short Decision Title>", title)
      .replaceAll("YYYY-MM-DD", date)
      .replace(
        "../context/<feature>-<date>/CONTEXT.md",
        "../context/CONTEXT-MAP.md",
      );
    files.set(adrPath, adr);
  }

  return makeFiles(rootDir, files);
}

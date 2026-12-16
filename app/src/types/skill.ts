export interface SkillFrontmatter {
  name: string;
  description: string;
  compatibility?: string;
  "disable-model-invocation"?: boolean;
  tags?: string[];
}

export interface SkillDocument {
  filePath: string;
  frontmatter: SkillFrontmatter;
  body: string;
}

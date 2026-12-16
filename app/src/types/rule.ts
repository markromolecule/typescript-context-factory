export interface GlobalRuleFrontmatter {
  name: string;
  description: string;
  appliesTo: string[];
  layers?: string[];
  alwaysApply: boolean;
  tags?: string[];
}

export interface GlobalRuleDocument {
  filePath: string;
  frontmatter: GlobalRuleFrontmatter;
  body: string;
}

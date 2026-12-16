export interface GlobalRuleFrontmatter {
  name: string;
  description: string;
  scope: string;
  appliesTo: string[];
  layers: string[];
  alwaysApply: boolean;
  tags?: string[];
}

export interface GlobalRuleDocument {
  filePath: string;
  frontmatter: GlobalRuleFrontmatter;
  body: string;
}

export interface TypeScriptRuleFrontmatter {
  name: string;
  description: string;
  scope: string;
  appliesTo: string[];
  layers: string[];
  principles: string[];
  alwaysApply: boolean;
}

export interface TypeScriptRuleDocument {
  filePath: string;
  frontmatter: TypeScriptRuleFrontmatter;
  body: string;
}

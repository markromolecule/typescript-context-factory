export interface AgentFrontmatter {
  name: string;
  title: string;
  role: string;
  description: string;
  aliases?: string[];
  skills?: string[];
  workflows?: string[];
  rules?: string[];
  tags?: string[];
}

export interface AgentDocument {
  filePath: string;
  frontmatter: AgentFrontmatter;
  body: string;
}

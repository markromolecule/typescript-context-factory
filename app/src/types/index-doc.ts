export interface IndexFrontmatter {
  title: string;
  type: "index";
  tags: string[];
}

export interface IndexDocument {
  filePath: string;
  frontmatter: IndexFrontmatter;
  body: string;
}

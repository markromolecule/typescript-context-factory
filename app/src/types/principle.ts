export type PrincipleType =
  "fact" | "concept" | "contract" | "procedure" | "runbook" | "example";

export type PrincipleStatus = "draft" | "active" | "deprecated" | "superseded";

export type PrincipleAuthority =
  "canonical" | "reviewed" | "reference" | "example";

export interface PrincipleFrontmatter {
  id: string;
  title: string;
  type: PrincipleType;
  status: PrincipleStatus;
  scope: string[];
  owner: string;
  authority: PrincipleAuthority;
  created: string;
  lastVerified: string;
  reviewAfter: string;
  appliesTo?: string[];
  supersedes?: string[];
  sources: string[];
  tags?: string[];
}

export interface PrincipleDocument {
  filePath: string;
  frontmatter: PrincipleFrontmatter;
  body: string;
}

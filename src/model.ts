/** The data model every output is rendered from. */

export type Format = "email" | "page" | "document" | "card";

export type ChangeType = "breaking" | "added" | "changed" | "fixed" | "performance" | "deprecated" | "removed" | "security";

/** A run of inline text, parsed from the changelog's markdown. */
export type Inline =
  | { kind: "text"; value: string }
  | { kind: "code"; value: string }
  | { kind: "bold"; value: string }
  | { kind: "link"; value: string; href: string };

export interface Change {
  type: ChangeType;
  text: Inline[];
  /** Plain text, used for length estimates and plain-text email. */
  plain: string;
  pr?: number;
  author?: string;
}

export interface Highlight {
  title: string;
  body: Inline[];
  plain: string;
}

/** One line of the optional "By the numbers" section: `- **3.1×** higher throughput`. */
export interface NumberFact {
  value: string;
  label: string;
}

export interface Release {
  version: string;
  date: string;
  codename?: string;
  summary?: Inline[];
  summaryPlain?: string;
  highlights: Highlight[];
  numbers: NumberFact[];
  changes: Change[];
  contributors: string[];
  previousVersion?: string;
}

export interface CommunityLink {
  label: string;
  /** One short line under the label. */
  note: string;
  href: string;
}

export interface ProjectConfig {
  name: string;
  tagline: string;
  /** Hero headline; `{name}` and `{version}` are filled in. */
  headline: string;
  /** GitHub "owner/name", used for PR, compare and profile links. */
  repo: string;
  website: string;
  docsUrl: string;
  upgradeGuideUrl?: string;
  /** Install command; `{version}` is replaced with the release version. */
  install: string;
  accent: string;
  company: string;
  address: string;
  /** "Join the crew" tiles on the page and in the email. */
  community: CommunityLink[];
  /**
   * Newsletter signup on the web page. With `action`, the page gets a real
   * `<form method="post">` to your provider (Buttondown, Mailchimp, ConvertKit…);
   * with only `url`, a button that links to your signup page.
   */
  newsletter?: { action?: string; field?: string; url?: string };
}

/** Everything a template needs: the project and the release. */
export interface KitProps {
  project: ProjectConfig;
  release: Release;
}

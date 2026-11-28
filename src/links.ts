import type { ProjectConfig, Release } from "./model";

const gh = (p: ProjectConfig) => `https://github.com/${p.repo}`;

export const links = {
  repo: (p: ProjectConfig) => gh(p),
  pr: (p: ProjectConfig, n: number) => `${gh(p)}/pull/${n}`,
  user: (handle: string) => `https://github.com/${handle}`,
  release: (p: ProjectConfig, r: Release) => `${gh(p)}/releases/tag/v${r.version}`,
  compare: (p: ProjectConfig, r: Release) =>
    r.previousVersion ? `${gh(p)}/compare/v${r.previousVersion}...v${r.version}` : `${gh(p)}/commits/v${r.version}`,
  /** Where the web page version is published. */
  notes: (p: ProjectConfig, r: Release) => `${p.website.replace(/\/$/, "")}/changelog/${r.version}`,
  upgrade: (p: ProjectConfig) => p.upgradeGuideUrl ?? p.docsUrl,
  /** A contributor's merged PRs in this repo. */
  prsBy: (p: ProjectConfig, handle: string) => `${gh(p)}/pulls?q=is%3Apr+is%3Amerged+author%3A${handle}`,
};

export const installCommand = (p: ProjectConfig, r: Release) => p.install.replaceAll("{version}", r.version);

export const headline = (p: ProjectConfig, r: Release) =>
  p.headline.replaceAll("{name}", p.name).replaceAll("{version}", r.version);

/** Escapes text for the hand-written markup in Html blocks. */
export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function formatDate(iso: string) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

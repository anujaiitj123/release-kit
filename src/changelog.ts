/**
 * A small parser for Keep a Changelog style markdown.
 *
 *   ## [2.4.0] - 2026-11-27 - Codename
 *   > One-paragraph summary (optional)
 *   ### Highlights        (optional: "- **Title** — body")
 *   ### By the numbers    (optional: "- **3.1×** higher throughput")
 *   ### Added / Changed / Fixed / Breaking / Performance / Deprecated / Removed / Security
 *   - Item text with `code`, **bold**, [links](https://…) (#123) @author
 */
import type { Change, ChangeType, Highlight, Inline, NumberFact, Release } from "./model";

const SECTION_TYPES: Record<string, ChangeType> = {
  breaking: "breaking",
  "breaking changes": "breaking",
  added: "added",
  features: "added",
  changed: "changed",
  fixed: "fixed",
  "bug fixes": "fixed",
  performance: "performance",
  deprecated: "deprecated",
  removed: "removed",
  security: "security",
};

/** Splits inline markdown into runs: `code`, **bold**, [text](url) and plain text. */
export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  for (const m of src.matchAll(re)) {
    if (m.index! > last) out.push({ kind: "text", value: src.slice(last, m.index) });
    if (m[1]) out.push({ kind: "code", value: m[1] });
    else if (m[2]) out.push({ kind: "bold", value: m[2] });
    else out.push({ kind: "link", value: m[3], href: m[4] });
    last = m.index! + m[0].length;
  }
  if (last < src.length) out.push({ kind: "text", value: src.slice(last) });
  return out;
}

export const toPlain = (runs: Inline[]) => runs.map((r) => r.value).join("");

function parseChange(type: ChangeType, line: string): Change {
  let text = line.trim();
  let author: string | undefined;
  let pr: number | undefined;

  const authorMatch = text.match(/\s@([A-Za-z0-9-]+)\s*$/);
  if (authorMatch) {
    author = authorMatch[1];
    text = text.slice(0, authorMatch.index).trim();
  }
  const prMatch = text.match(/\s\(#(\d+)\)\s*$/);
  if (prMatch) {
    pr = Number(prMatch[1]);
    text = text.slice(0, prMatch.index).trim();
  }
  const runs = parseInline(text);
  return { type, text: runs, plain: toPlain(runs), pr, author };
}

function parseHighlight(line: string): Highlight {
  const m = line.match(/^\*\*(.+?)\*\*\s*[—–:-]\s*(.+)$/);
  const title = m ? m[1] : line;
  const body = parseInline(m ? m[2] : "");
  return { title, body, plain: toPlain(body) };
}

function parseNumber(line: string): NumberFact | null {
  const m = line.match(/^\*\*(.+?)\*\*\s*(.+)$/);
  return m ? { value: m[1].trim(), label: m[2].trim() } : null;
}

export interface ParsedChangelog {
  releases: Release[];
}

export function parseChangelog(markdown: string): ParsedChangelog {
  const lines = markdown.split(/\r?\n/);
  const releases: Release[] = [];
  let current: Release | null = null;
  let section: ChangeType | "highlights" | "numbers" | null = null;
  let summary: string[] = [];

  const flushSummary = () => {
    if (current && summary.length) {
      const runs = parseInline(summary.join(" "));
      current.summary = runs;
      current.summaryPlain = toPlain(runs);
    }
    summary = [];
  };

  for (const raw of lines) {
    const line = raw.trimEnd();

    const version = line.match(/^##\s+\[?v?(\d+\.\d+\.\d+[^\]\s]*)\]?(?:\s*[-–—]\s*(\d{4}-\d{2}-\d{2}))?(?:\s*[-–—]\s*(.+))?\s*$/);
    if (version) {
      flushSummary();
      current = {
        version: version[1],
        date: version[2] ?? "",
        codename: version[3]?.replace(/^["“]|["”]$/g, "").trim() || undefined,
        highlights: [],
        numbers: [],
        changes: [],
        contributors: [],
      };
      releases.push(current);
      section = null;
      continue;
    }
    if (!current) continue;

    const heading = line.match(/^###\s+(.+)$/);
    if (heading) {
      flushSummary();
      const name = heading[1].trim().toLowerCase();
      section =
        name === "highlights"
          ? "highlights"
          : name === "by the numbers" || name === "numbers"
            ? "numbers"
            : SECTION_TYPES[name] ?? null;
      continue;
    }

    if (line.startsWith(">") && section === null) {
      summary.push(line.replace(/^>\s?/, ""));
      continue;
    }

    const item = line.match(/^\s*[-*]\s+(.+)$/);
    if (item && section) {
      if (section === "highlights") current.highlights.push(parseHighlight(item[1]));
      else if (section === "numbers") {
        const n = parseNumber(item[1]);
        if (n) current.numbers.push(n);
      }
      else current.changes.push(parseChange(section, item[1]));
    }
  }
  flushSummary();

  for (let i = 0; i < releases.length; i++) {
    const r = releases[i];
    r.previousVersion = releases[i + 1]?.version;
    r.contributors = [...new Set(r.changes.map((c) => c.author).filter(Boolean) as string[])];
  }
  return { releases };
}

/** The release asked for, or the newest one. */
export function pickRelease(parsed: ParsedChangelog, version?: string): Release {
  const wanted = version?.replace(/^v/, "");
  const release = wanted ? parsed.releases.find((r) => r.version === wanted) : parsed.releases[0];
  if (!release) {
    const known = parsed.releases.map((r) => r.version).join(", ") || "none";
    throw new Error(`Release ${version ?? "(latest)"} not found in the changelog. Found: ${known}`);
  }
  return release;
}

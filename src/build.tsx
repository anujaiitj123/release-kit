/**
 * Release Kit build: CHANGELOG.md → email, web page, PDF and social cards.
 *
 *   npm run build                         latest release, light + dark
 *   npm run build -- --version 2.3.0      a specific release
 *   npm run build -- --theme dark         one theme only
 *   npm run build -- --only email,card    some outputs only
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { ElementsError, formatDiagnostics, render, type Diagnostic } from "@hyper-elements/react";
import { renderPdf } from "@hyper-elements/react/pdf";
import { renderImage } from "@hyper-elements/react/image";
import config from "../release-kit.config";
import { parseChangelog, pickRelease } from "./changelog";
import { loadFontFiles } from "./fonts";
import type { Mode } from "./theme";
import { ReleaseEmail } from "./outputs/ReleaseEmail";
import { ReleasePage } from "./outputs/ReleasePage";
import { ReleaseDocument } from "./outputs/ReleaseDocument";
import { ReleaseCard, ReleaseSquare } from "./outputs/ReleaseCard";

const OUTPUTS = ["email", "page", "pdf", "card"] as const;
type Output = (typeof OUTPUTS)[number];

const { values } = parseArgs({
  options: {
    changelog: { type: "string", default: "CHANGELOG.md" },
    version: { type: "string" },
    out: { type: "string", default: "out" },
    theme: { type: "string", default: "both" },
    only: { type: "string" },
  },
});

const modes: Mode[] = values.theme === "both" ? ["light", "dark"] : [values.theme as Mode];
const only = new Set<Output>((values.only?.split(",") as Output[]) ?? OUTPUTS);

const parsed = parseChangelog(await readFile(values.changelog!, "utf8"));
const release = pickRelease(parsed, values.version);
const props = { project: config, release };
const fonts = await loadFontFiles();

const written: { file: string; bytes: number }[] = [];
const notes: string[] = [];

async function write(file: string, data: string | Uint8Array) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, data);
  written.push({ file, bytes: typeof data === "string" ? Buffer.byteLength(data) : data.byteLength });
}

/** Keeps warnings; drops the info note about the optional email client checks (`npm run check` runs those). */
function report(name: string, diagnostics: Diagnostic[]) {
  const shown = diagnostics.filter((d) => d.severity !== "info");
  if (shown.length) notes.push(`${name}\n${formatDiagnostics(shown)}`);
}

async function buildPdf(mode: Mode) {
  // A Document doesn't flow onto new pages, so lay the changes out with a height
  // budget and shrink it until no page reports `document/overflow`.
  for (let budget = 860; budget >= 400; budget -= 60) {
    const doc = <ReleaseDocument {...props} mode={mode} budget={budget} />;
    const checked = await render(doc);
    if (checked.diagnostics.some((d) => d.code === "document/overflow")) continue;
    const { pdf, diagnostics } = await renderPdf(doc, { fonts, date: new Date(`${release.date || "2026-01-01"}T12:00:00Z`) });
    report(`pdf (${mode})`, diagnostics);
    return pdf;
  }
  throw new Error("The PDF's pages still overflow at the smallest budget: shorten the changelog entries.");
}

try {
  for (const mode of modes) {
    const dir = path.join(values.out!, mode);

    if (only.has("email")) {
      const { html, text, diagnostics } = await render(<ReleaseEmail {...props} mode={mode} />);
      report(`email (${mode})`, diagnostics);
      await write(path.join(dir, "email.html"), html);
      await write(path.join(dir, "email.txt"), text);
    }

    if (only.has("page")) {
      const { html, diagnostics } = await render(<ReleasePage {...props} history={parsed.releases} mode={mode} />);
      report(`page (${mode})`, diagnostics);
      await write(path.join(dir, "index.html"), html);
    }

    if (only.has("pdf")) {
      await write(path.join(dir, `release-notes-v${release.version}.pdf`), await buildPdf(mode));
    }

    if (only.has("card")) {
      for (const [name, el] of [
        ["card", <ReleaseCard {...props} mode={mode} />],
        ["card-square", <ReleaseSquare {...props} mode={mode} />],
      ] as const) {
        const { image, diagnostics } = await renderImage(el, { fonts, scale: 1 });
        report(`${name} (${mode})`, diagnostics);
        await write(path.join(dir, `${name}.png`), image);
      }
    }
  }
} catch (e) {
  if (!(e instanceof ElementsError)) throw e;
  console.error(formatDiagnostics(e.diagnostics));
  process.exit(1);
}

console.log(`\n  ${config.name} v${release.version}${release.codename ? ` “${release.codename}”` : ""}  ·  ${release.changes.length} changes\n`);
for (const w of written) console.log(`  ✓ ${w.file.padEnd(46)} ${(w.bytes / 1024).toFixed(1).padStart(7)} KB`);
if (notes.length) console.log(`\n${notes.join("\n\n")}`);
console.log("");

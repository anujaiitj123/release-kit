/**
 * Fonts for every output.
 *
 * - Email and Page load Anton, DM Sans and JetBrains Mono from the Fontsource CDN and fall
 *   back to system fonts where a client blocks web fonts (most email clients).
 * - PDF and PNG are drawn on your machine with no network, so they get the font
 *   files from the @fontsource packages in node_modules.
 */
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

const FAMILIES = [
  { family: "Anton", pkg: "@fontsource/anton", file: "anton", cdn: "anton", weights: [400] },
  { family: "DM Sans", pkg: "@fontsource/dm-sans", file: "dm-sans", cdn: "dm-sans", weights: [400, 500, 700] },
  { family: "JetBrains Mono", pkg: "@fontsource/jetbrains-mono", file: "jetbrains-mono", cdn: "jetbrains-mono", weights: [400, 500, 700] },
] as const;

/** For an Email's or a Page's `fonts` prop. */
export const WEB_FONTS = FAMILIES.flatMap((f) =>
  f.weights.map((weight) => ({
    family: f.family,
    src: `https://cdn.jsdelivr.net/fontsource/fonts/${f.cdn}@latest/latin-${weight}-normal.woff2`,
    format: "woff2" as const,
    weight,
    style: "normal" as const,
  })),
);

/** For renderPdf() and renderImage(): the font files themselves. */
export async function loadFontFiles() {
  const out: { family: string; src: Uint8Array; weight: number; style: "normal" }[] = [];
  for (const f of FAMILIES) {
    const dir = path.join(path.dirname(require.resolve(`${f.pkg}/package.json`)), "files");
    for (const weight of f.weights) {
      const src = await readFile(path.join(dir, `${f.file}-latin-${weight}-normal.woff`));
      out.push({ family: f.family, src: new Uint8Array(src), weight, style: "normal" });
    }
  }
  return out;
}

/**
 * `npm run preview`: the release email as Outlook, Outlook.com, Gmail and Apple
 * Mail draw it, from @hyper-elements/email-clients' models of each client. Runs
 * locally: no test sends, no accounts. Open the files in Chrome or Edge.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { renderInEmailClients } from "@hyper-elements/email-clients";
import config from "../release-kit.config";
import { parseChangelog, pickRelease } from "./changelog";
import { ReleaseEmail } from "./outputs/ReleaseEmail";
import type { Mode } from "./theme";

const { values } = parseArgs({
  options: {
    changelog: { type: "string", default: "CHANGELOG.md" },
    version: { type: "string" },
    theme: { type: "string", default: "light" },
    out: { type: "string", default: "out/email-clients" },
  },
});

const release = pickRelease(parseChangelog(await readFile(values.changelog!, "utf8")), values.version);
const { previews, skipped } = await renderInEmailClients(
  <ReleaseEmail project={config} release={release} mode={values.theme as Mode} />,
  { dark: true, fonts: "inline" },
);

await mkdir(values.out!, { recursive: true });
for (const p of previews) {
  await writeFile(path.join(values.out!, p.filename), p.html);
  console.log(`✓ ${path.join(values.out!, p.filename).padEnd(48)} ${p.variant}, ${p.width}px${p.approximate ? " (approximate model)" : ""}`);
}
for (const s of skipped) console.log(`- ${s.client}${s.dark ? " (dark)" : ""}: ${s.reason}`);

/**
 * `npm run check`: validates every output before anything is sent or published.
 *
 * The email also runs @hyper-elements/email-clients' checks: what classic
 * Outlook, Gmail, Apple Mail and other clients remove or change. Exits 1 on any
 * error, so it can gate CI.
 */
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { formatDiagnostics, validate, type Diagnostic } from "@hyper-elements/react";
import { emailClients } from "@hyper-elements/email-clients";
import config from "../release-kit.config";
import { parseChangelog, pickRelease } from "./changelog";
import { ReleaseEmail } from "./outputs/ReleaseEmail";
import { ReleasePage } from "./outputs/ReleasePage";
import { ReleaseDocument } from "./outputs/ReleaseDocument";
import { ReleaseCard, ReleaseSquare } from "./outputs/ReleaseCard";

const { values } = parseArgs({
  options: {
    changelog: { type: "string", default: "CHANGELOG.md" },
    version: { type: "string" },
    strict: { type: "boolean", default: false },
  },
});

const parsed = parseChangelog(await readFile(values.changelog!, "utf8"));
const release = pickRelease(parsed, values.version);
const props = { project: config, release };
const plugins = [await emailClients()];

let errors = 0;
let warnings = 0;

for (const mode of ["light", "dark"] as const) {
  const designs = [
    ["email", <ReleaseEmail {...props} mode={mode} />],
    ["page", <ReleasePage {...props} history={parsed.releases} mode={mode} />],
    ["pdf", <ReleaseDocument {...props} mode={mode} />],
    ["card", <ReleaseCard {...props} mode={mode} />],
    ["card-square", <ReleaseSquare {...props} mode={mode} />],
  ] as const;

  for (const [name, el] of designs) {
    const { diagnostics } = await validate(el, name === "email" ? { plugins } : undefined);
    // The PDF lays changes out by estimate; `npm run build` re-paginates on overflow, so it isn't an error here.
    const shown = diagnostics.filter((d: Diagnostic) => d.severity !== "info" && d.code !== "document/overflow");
    errors += shown.filter((d) => d.severity === "error").length;
    warnings += shown.filter((d) => d.severity === "warning").length;
    console.log(`${shown.length ? "✗" : "✓"} ${name} (${mode})`);
    if (shown.length) console.log(formatDiagnostics(shown).replace(/^/gm, "    "));
  }
}

console.log(`\n${errors} errors, ${warnings} warnings`);
if (errors || (values.strict && warnings)) process.exit(1);

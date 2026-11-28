import { Column, Document, Link, PageFooter, PageHeader, PageNumber, Row, Text, token } from "@hyper-elements/react";
import type { Change, ChangeType, KitProps } from "../model";
import { links } from "../links";
import { createTheme, FLAVOURS, FONT_MONO, INK, ON_FLAVOUR, SEP, STROKE, type Mode } from "../theme";
import { Eyebrow, SectionTitle, Wordmark } from "../components/Brand";
import { Hero } from "../components/Hero";
import { InstallBlock } from "../components/Install";
import { ChangeBar, ChangeLegend, StatStickers } from "../components/Stats";
import { Highlights } from "../components/Highlights";
import { Numbers } from "../components/Numbers";
import { BreakingCallout, ChangeGroup, groupChanges } from "../components/Changes";
import { Spotlight } from "../components/Spotlight";

/** A4 at 96 dpi is 794 × 1123 px. */
const MARGIN = 52;
const CONTENT_WIDTH = 794 - MARGIN * 2;

type Block =
  | { kind: "numbers" }
  | { kind: "breaking"; items: Change[] }
  | { kind: "group"; type: ChangeType; items: Change[]; continued: boolean }
  | { kind: "spotlight" };

/** Rough height of one change line in the PDF (12.5px text, ~105 characters a line). */
function itemHeight(c: Change) {
  const chars = c.plain.length + 16;
  return Math.ceil(chars / 105) * 19 + 7;
}

/**
 * A Document doesn't flow across pages: what doesn't fit is cut off. So the
 * blocks are laid out onto pages here, by estimated height. The build script
 * checks for `document/overflow` and calls this again with a smaller budget
 * until every page fits.
 */
export function paginate(release: KitProps["release"], budget: number): Block[][] {
  const pages: Block[][] = [[]];
  const GAP = 26;
  const HEADER = 34;
  let used = 0;
  const newPage = () => {
    if (pages[pages.length - 1].length) pages.push([]);
    used = 0;
  };
  const add = (block: Block, h: number) => {
    pages[pages.length - 1].push(block);
    used += h + GAP;
  };
  /** A block that can't be split: on this page if it fits, else on the next. */
  const place = (block: Block, h: number) => {
    if (used + h > budget) newPage();
    add(block, h);
  };

  if (release.numbers.length) place({ kind: "numbers" }, 150);

  const breaking = release.changes.filter((c) => c.type === "breaking");
  if (breaking.length) place({ kind: "breaking", items: breaking }, 130 + breaking.reduce((n, c) => n + itemHeight(c), 0));

  // Change groups split between items, with the header repeated as "continued".
  for (const g of groupChanges(release.changes).filter((g) => g.type !== "breaking")) {
    if (used + HEADER + itemHeight(g.items[0]) > budget) newPage();
    let chunk: Change[] = [];
    let h = HEADER;
    let continued = false;
    for (const c of g.items) {
      const ih = itemHeight(c);
      if (chunk.length && used + h + ih > budget) {
        add({ kind: "group", type: g.type, items: chunk, continued }, h);
        newPage();
        chunk = [];
        h = HEADER;
        continued = true;
      }
      chunk.push(c);
      h += ih;
    }
    add({ kind: "group", type: g.type, items: chunk, continued }, h);
  }

  if (release.contributors.length) place({ kind: "spotlight" }, 56 + Math.ceil(release.contributors.length / 3) * 150);
  return pages.filter((p) => p.length);
}

/** The PDF release notes: a cover page, then every change, with page numbers. */
export function ReleaseDocument({ project, release, mode = "light", budget = 860 }: KitProps & { mode?: Mode; budget?: number }) {
  const theme = createTheme(project.accent, mode);
  const pages = paginate(release, budget);
  const small = { fontFamily: FONT_MONO, fontSize: 9.5, fontWeight: 700 as const, letterSpacing: 1, color: token("colors.muted"), lineHeight: 1.4 };

  return (
    <Document
      theme={theme}
      size="A4"
      margin={MARGIN}
      title={`${project.name} ${release.version} release notes`}
      lang="en"
      style={{ backgroundColor: token("colors.background"), gap: 24, fontSize: 13 }}
    >
      <PageHeader style={{ padding: [0, 0, 12], border: { bottom: { width: STROKE, style: "solid", color: token("colors.border") } } }}>
        <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Wordmark project={project} size={16} />
          <Text style={{ ...small, textAlign: "right" }}>{`RELEASE NOTES${SEP}v${release.version}`}</Text>
        </Row>
      </PageHeader>

      <PageFooter style={{ padding: [12, 0, 0], border: { top: { width: STROKE, style: "solid", color: token("colors.border") } } }}>
        <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Text style={small}>
            <Link href={links.notes(project, release)} style={{ color: token("colors.muted"), textDecoration: "none" }}>
              {links.notes(project, release).replace(/^https?:\/\//, "").toUpperCase()}
            </Link>
          </Text>
          <Text style={{ ...small, textAlign: "right" }}>
            {"PAGE "}
            <PageNumber />
            {" OF "}
            <PageNumber total />
          </Text>
        </Row>
      </PageFooter>

      {/* Cover */}
      <Document.Page style={{ gap: 24 }}>
        <Column style={{ padding: [18, 0, 0] }}>
          <Hero project={project} release={release} format="document" />
        </Column>
        <Row style={{ gap: 20, alignItems: "center" }}>
          <Column style={{ flex: "none" }}>
            <StatStickers release={release} format="document" size={92} gap={10} />
          </Column>
          {/* The stickers take 3 × 92 + 2 × 10 px; the install block gets the rest. */}
          <Column style={{ width: CONTENT_WIDTH - (3 * 92 + 2 * 10) - 20, flex: "none" }}>
            <InstallBlock project={project} release={release} format="document" size={11.5} />
          </Column>
        </Row>
        <Column style={{ gap: 8 }}>
          <ChangeBar release={release} format="document" mode={mode} width={CONTENT_WIDTH} height={12} />
          <ChangeLegend release={release} mode={mode} size={9.5} />
        </Column>
        {release.highlights.length ? (
          <Column style={{ gap: 12 }}>
            <Eyebrow>What’s new</Eyebrow>
            <Highlights highlights={release.highlights} format="document" accent={project.accent} />
          </Column>
        ) : null}
      </Document.Page>

      {pages.map((blocks, i) => (
        <Document.Page key={i} style={{ gap: 26 }}>
          <Column style={{ padding: [10, 0, 0] }}>
            <Eyebrow>{i === 0 ? "Everything in this release" : "Everything in this release, continued"}</Eyebrow>
          </Column>
          {blocks.map((b, j) =>
            b.kind === "numbers" ? (
              <Column
                key={j}
                tokens={{ colors: ON_FLAVOUR }}
                style={{ backgroundColor: FLAVOURS.sun, border: { width: STROKE, style: "solid", color: INK }, borderRadius: 20, padding: [18, 22], gap: 12 }}
              >
                <SectionTitle title="By the numbers" format="document" size={26} />
                <Numbers numbers={release.numbers} format="document" />
              </Column>
            ) : b.kind === "breaking" ? (
              <BreakingCallout key={j} items={b.items} project={project} format="document" />
            ) : b.kind === "group" ? (
              <ChangeGroup key={j} type={b.type} items={b.items} project={project} format="document" continued={b.continued} />
            ) : (
              <Column key={j} style={{ gap: 12 }}>
                <SectionTitle title="Contributor spotlight" format="document" size={26} />
                <Spotlight release={release} project={project} format="document" />
              </Column>
            ),
          )}
        </Document.Page>
      ))}
    </Document>
  );
}

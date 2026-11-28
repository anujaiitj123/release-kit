import { Column, Heading, Row, Span, Text, token } from "@hyper-elements/react";
import type { Format, KitProps } from "../model";
import { formatDate } from "../links";
import { FONT_MONO, NBSP, SEP } from "../theme";
import { Pill } from "./Brand";
import { Runs } from "./Runs";

const HEADLINE_SIZE: Record<Format, number> = { email: 64, page: 132, document: 84, card: 160 };

/**
 * "LANYARD 2.4.0 IS HERE!": the headline from the config, with the version in
 * the accent colour.
 */
export function Headline({ project, release, format, size }: KitProps & { format: Format; size?: number }) {
  const fontSize = size ?? HEADLINE_SIZE[format];
  // In a browser, word joiners keep "2.4.0" on one line. The PDF and PNG fonts
  // have no glyph for U+2060, and there the version never wraps anyway.
  const version = format === "email" || format === "page" ? release.version.split("").join("\u2060") : release.version;
  // In a PDF or PNG a plain space at the edge of a text run is dropped, so the
  // spaces next to the version become non-breaking there. Browsers keep them,
  // and need them breakable so the headline can wrap.
  const drawn = format === "document" || format === "card";
  const [before, after = ""] = project.headline
    .replaceAll("{name}", project.name)
    .split("{version}")
    .map((part, i) => (!drawn ? part : i === 0 ? part.replace(/ $/, NBSP) : part.replace(/^ /, NBSP)));
  return (
    <Heading
      level={1}
      style={{
        fontSize,
        // react-pdf sets Anton's lines tighter than browsers do, so the PDF gets more room.
        lineHeight: format === "document" ? 1.02 : 0.92,
        ...(format === "email" || format === "page" ? { mobile: { fontSize: Math.round(fontSize * (format === "page" ? 0.46 : 0.72)) } } : {}),
      }}
    >
      {before}
      <Span style={{ color: token("colors.primary") }}>{version}</Span>
      {after}
    </Heading>
  );
}

/** The top of every output: NEW RELEASE pill, codename and date, headline, summary. */
export function Hero({ project, release, format }: KitProps & { format: Format }) {
  const meta = [release.codename ? `“${release.codename}”` : null, formatDate(release.date)].filter(Boolean).join(SEP);
  const summarySize = format === "page" ? 22 : format === "email" ? 18 : 17;

  return (
    <Column style={{ gap: format === "email" ? 18 : 22 }}>
      <Row style={{ alignItems: "center", justifyContent: "start" }} stackOnMobile={false}>
        <Pill label="New release" bg={token("colors.primary")} format={format} size={format === "document" ? 10 : 12} />
        {meta ? (
          <Text style={{ fontFamily: FONT_MONO, fontSize: format === "document" ? 12 : 14, color: token("colors.muted"), padding: [0, 0, 0, 14] }}>
            {meta}
          </Text>
        ) : null}
      </Row>
      <Headline project={project} release={release} format={format} />
      {release.summary ? (
        <Text style={{ fontSize: summarySize, lineHeight: 1.5, maxWidth: format === "page" ? 720 : undefined, fontWeight: 500 }}>
          <Runs runs={release.summary} codeSize={summarySize - 3} />
        </Text>
      ) : null}
    </Column>
  );
}

import { Column, Grid, Heading, Row, Text, token } from "@hyper-elements/react";
import type { Format, Highlight } from "../model";
import { flavour, INK, ON_FLAVOUR, STROKE } from "../theme";
import { Pill } from "./Brand";
import { Runs } from "./Runs";

const box = (i: number) => ({
  backgroundColor: flavour(i),
  border: { width: STROKE, style: "solid" as const, color: INK },
  borderRadius: 24,
});

/** One highlight as a "flavour box": a bright card, a big number and a NEW! pill. */
function FlavourBox({ item, index, format, accent }: { item: Highlight; index: number; format: Format; accent: string }) {
  const compact = format === "email";
  return (
    <Column tokens={{ colors: ON_FLAVOUR }} style={{ ...box(index), padding: compact ? 24 : 30, gap: compact ? 10 : 14 }}>
      {compact ? (
        <Text style={{ fontFamily: token("fonts.display"), fontSize: 40, lineHeight: 1, color: INK }}>{String(index + 1).padStart(2, "0")}</Text>
      ) : (
        <Row style={{ alignItems: "center", justifyContent: "space-between" }} stackOnMobile={false}>
          <Text style={{ fontFamily: token("fonts.display"), fontSize: 64, lineHeight: 1, color: INK }}>{String(index + 1).padStart(2, "0")}</Text>
          <Row style={{ justifyContent: "end" }} stackOnMobile={false}>
            <Pill label="New!" bg={accent} font="display" size={18} format={format} />
          </Row>
        </Row>
      )}
      <Heading level={3} style={{ fontSize: compact ? 28 : 34, color: INK }}>
        {item.title}
      </Heading>
      <Text style={{ fontSize: compact ? 15 : 16, lineHeight: 1.55, color: token("colors.muted"), fontWeight: 500 }}>
        <Runs runs={item.body} codeSize={compact ? 13 : 14} />
      </Text>
    </Column>
  );
}

/** The release's headline features, like a shelf of product boxes. */
export function Highlights({ highlights, format, accent }: { highlights: Highlight[]; format: Format; accent: string }) {
  if (!highlights.length) return null;

  // In an email: stacked, so each box gets the full 536px for its text.
  if (format === "email") {
    return (
      <Column style={{ gap: 14 }}>
        {highlights.map((h, i) => (
          <FlavourBox key={h.title} item={h} index={i} format={format} accent={accent} />
        ))}
      </Column>
    );
  }

  // In the PDF: one wide box per highlight, number on the left, so code
  // samples never break across lines.
  if (format === "document") {
    return (
      <Column style={{ gap: 12 }}>
        {highlights.map((h, i) => (
          <Row key={h.title} tokens={{ colors: ON_FLAVOUR }} style={{ ...box(i), padding: [18, 22], gap: 20, alignItems: "start" }}>
            <Text style={{ fontFamily: token("fonts.display"), fontSize: 44, lineHeight: 1, color: INK, width: 52, flex: "none" }}>
              {String(i + 1).padStart(2, "0")}
            </Text>
            <Column style={{ gap: 6 }}>
              <Heading level={3} style={{ fontSize: 22, color: INK }}>
                {h.title}
              </Heading>
              <Text style={{ fontSize: 12.5, lineHeight: 1.55, color: token("colors.muted"), fontWeight: 500 }}>
                <Runs runs={h.body} codeSize={11.5} />
              </Text>
            </Column>
          </Row>
        ))}
      </Column>
    );
  }

  return (
    <Grid columns={Math.min(3, highlights.length)} style={{ gap: 24, alignItems: "stretch" }}>
      {highlights.map((h, i) => (
        <FlavourBox key={h.title} item={h} index={i} format={format} accent={accent} />
      ))}
    </Grid>
  );
}

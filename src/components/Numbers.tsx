import { Column, Grid, Row, Text, token } from "@hyper-elements/react";
import type { Format, NumberFact } from "../model";
import { INK, STROKE } from "../theme";

function Fact({ fact, format }: { fact: NumberFact; format: Format }) {
  const size = format === "page" ? 84 : format === "email" ? 48 : 44;
  return (
    <Column
      style={{
        gap: 6,
        border: { top: { width: STROKE, style: "solid", color: INK } },
        padding: [format === "document" ? 10 : 16, 0, 0, 0],
      }}
    >
      <Text style={{ fontFamily: token("fonts.display"), fontSize: size, lineHeight: 1, color: INK, ...(format === "page" ? { mobile: { fontSize: 56 } } : {}) }}>
        {fact.value}
      </Text>
      <Text style={{ fontSize: format === "document" ? 12 : 15, fontWeight: 700, lineHeight: 1.35, color: INK }}>{fact.label}</Text>
    </Column>
  );
}

/**
 * "By the numbers": the release's measurable wins, from the changelog's
 * optional `### By the numbers` section. Drawn on a bright band by the caller.
 */
export function Numbers({ numbers, format }: { numbers: NumberFact[]; format: Format }) {
  if (!numbers.length) return null;
  const facts = numbers.slice(0, 4);

  // Email: two rows of two (a Grid of four would leave 120px each).
  if (format === "email") {
    const rows = [facts.slice(0, 2), facts.slice(2, 4)].filter((r) => r.length);
    return (
      <Column style={{ gap: 20 }}>
        {rows.map((row, i) => (
          <Row key={i} style={{ gap: 24 }}>
            {row.map((f) => (
              <Fact key={f.value + f.label} fact={f} format={format} />
            ))}
            {row.length === 1 ? <Column /> : null}
          </Row>
        ))}
      </Column>
    );
  }

  return (
    <Grid columns={facts.length} style={{ gap: format === "page" ? 32 : 18 }}>
      {facts.map((f) => (
        <Fact key={f.value + f.label} fact={f} format={format} />
      ))}
    </Grid>
  );
}

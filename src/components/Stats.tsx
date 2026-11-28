import { Column, Rect, Row, Span, Svg, Text, token } from "@hyper-elements/react";
import type { ChangeType, Format, Release } from "../model";
import { FLAVOURS, FONT_MONO, INK, NBSP, palette, SEP, TYPE_LABEL, TYPE_ORDER, type Mode } from "../theme";
import { Sticker } from "./Brand";

export function countByType(release: Release) {
  const counts = new Map<ChangeType, number>();
  for (const c of release.changes) counts.set(c.type, (counts.get(c.type) ?? 0) + 1);
  return TYPE_ORDER.filter((t) => counts.has(t)).map((type) => ({ type, count: counts.get(type)! }));
}

/**
 * A stacked bar of the release's changes by type.
 *
 * The same data takes a different primitive per format: an `Svg` of `Rect`s on
 * the page, in the PDF and in the image, and a `Row` of sized `Column`s in the
 * email (email clients can't show SVG).
 */
export function ChangeBar({ release, format, mode, width, height = 12 }: { release: Release; format: Format; mode: Mode; width: number; height?: number }) {
  const parts = countByType(release);
  const total = parts.reduce((n, p) => n + p.count, 0) || 1;
  const colors = palette(mode);
  const gap = 4;
  const usable = width - gap * (parts.length - 1);
  // Whole pixels, with the rounding remainder on the last part, so the bar is exactly `width`.
  const widths = parts.map((p) => Math.max(6, Math.floor((p.count / total) * usable)));
  widths[widths.length - 1] += usable - widths.reduce((a, b) => a + b, 0);

  if (format === "email") {
    return (
      <Row style={{ gap, width }} stackOnMobile={false}>
        {parts.map((p, i) => (
          <Column key={p.type} style={{ width: widths[i], height, flex: "none", backgroundColor: colors[p.type], borderRadius: height / 2 }} />
        ))}
      </Row>
    );
  }

  let x = 0;
  const stroke = mode === "dark" ? colors.border : INK;
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} title="Changes by type">
      {parts.map((p, i) => {
        const rect = (
          <Rect key={p.type} x={x + 1} y={1} width={widths[i] - 2} height={height - 2} rx={(height - 2) / 2} style={{ fill: colors[p.type], stroke, strokeWidth: 1.5 }} />
        );
        x += widths[i] + gap;
        return rect;
      })}
    </Svg>
  );
}

/** "2 breaking · 5 added …" — each count in its type's colour on a pill of ink. */
export function ChangeLegend({ release, size = 13 }: { release: Release; mode: Mode; size?: number }) {
  const parts = countByType(release);
  return (
    <Text style={{ fontFamily: FONT_MONO, fontSize: size, fontWeight: 700, color: token("colors.muted"), lineHeight: 1.8 }}>
      {parts.map((p, i) => (
        <Span key={p.type}>
          <Span style={{ color: token("colors.foreground") }}>{`${p.count}${NBSP}`}</Span>
          <Span style={{ backgroundColor: token(`colors.${p.type}`), color: INK }}>{`${NBSP}${TYPE_LABEL[p.type].toLowerCase()}${NBSP}`}</Span>
          {i < parts.length - 1 ? SEP : ""}
        </Span>
      ))}
    </Text>
  );
}

/** Three round stickers: changes, contributors, and breaking changes (or highlights). */
export function StatStickers({ release, format, size = 116, gap = 14 }: { release: Release; format: Format; size?: number; gap?: number }) {
  const breaking = release.changes.filter((c) => c.type === "breaking").length;
  const stickers = [
    { value: String(release.changes.length), label: "changes", bg: FLAVOURS.sun },
    { value: String(release.contributors.length), label: "authors", bg: FLAVOURS.mint },
    breaking
      ? { value: String(breaking), label: "breaking", bg: FLAVOURS.tomato }
      : { value: String(release.highlights.length), label: "highlights", bg: FLAVOURS.sky },
  ];
  return (
    <Row style={{ justifyContent: "start", alignItems: "center" }} stackOnMobile={false}>
      {stickers.map((s, i) => (
        <Column key={s.label} style={{ flex: "none", width: size + (i < stickers.length - 1 ? gap : 0), padding: [0, i < stickers.length - 1 ? gap : 0, 0, 0] }}>
          <Sticker value={s.value} label={s.label} bg={s.bg} size={size} format={format} />
        </Column>
      ))}
    </Row>
  );
}

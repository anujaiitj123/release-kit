import { Column, Heading, Link, Row, Text, token, type Token } from "@hyper-elements/react";
import type { Format, ProjectConfig } from "../model";
import { FONT_MONO, INK, NBSP, STROKE } from "../theme";

/**
 * The project's wordmark: an accent dot and the name in the display face. Built
 * from a box and text only, so it draws the same in an email, a page, a PDF and
 * a PNG without any image files.
 */
export function Wordmark({ project, size = 22, href }: { project: ProjectConfig; size?: number; href?: string }) {
  const mark = Math.round(size * 0.82);
  const name = project.name.toUpperCase();
  return (
    <Row style={{ alignItems: "center", justifyContent: "start" }} stackOnMobile={false}>
      <Column
        style={{
          width: mark,
          height: mark,
          backgroundColor: token("colors.primary"),
          border: { width: Math.max(1.5, size / 12), style: "solid", color: token("colors.border") },
          borderRadius: mark,
          flex: "none",
          overflow: "hidden",
        }}
      >
        {/* Non-breaking spaces, so classic Outlook draws the cell at its size (it ignores width on an empty cell). */}
        <Text style={{ fontSize: Math.round(mark / 2), lineHeight: `${mark - 4}px`, color: token("colors.primary") }}>{NBSP.repeat(5)}</Text>
      </Column>
      <Text
        style={{
          fontFamily: token("fonts.display"),
          fontSize: size,
          lineHeight: 1,
          letterSpacing: 0.5,
          color: token("colors.foreground"),
          flex: "none",
          // Padding rather than the Row's gap: classic Outlook drops gaps.
          padding: [0, 0, 0, Math.round(size * 0.45)],
        }}
      >
        {href ? (
          <Link href={href} style={{ color: token("colors.foreground"), textDecoration: "none" }}>
            {name}
          </Link>
        ) : (
          name
        )}
      </Text>
    </Row>
  );
}

/** Small uppercase mono label. */
export function Eyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  return <Text style={{ apply: ["eyebrow"], ...(color ? { color } : {}) }}>{children}</Text>;
}

/**
 * A filled, outlined pill: NEW RELEASE, BREAKING, a highlight's name… In an
 * email it gets a computed width, because classic Outlook can't size a box to
 * its text (the email-client checks flag it otherwise).
 */
export function Pill({
  label,
  bg,
  size = 12,
  font = "mono",
  format,
  color = INK,
  border = token("colors.border"),
  hidden,
  inColumn = false,
}: {
  label: string;
  bg: string | Token;
  size?: number;
  font?: "mono" | "display";
  format?: Format;
  color?: string | Token;
  border?: string | Token;
  hidden?: { mobile?: boolean; desktop?: boolean };
  /** Set when the pill sits in a Column, where `flex` doesn't apply. */
  inColumn?: boolean;
}) {
  const padX = Math.round(size * (font === "display" ? 1 : 0.95));
  const advance = font === "mono" ? size * 0.6 + size * 0.11 : size * 0.5;
  const width = Math.ceil(label.length * advance + padX * 2 + STROKE * 2 + 6);
  return (
    <Column
      hidden={hidden}
      style={{
        ...(inColumn ? {} : { flex: "none" as const }),
        ...(format === "email" ? { width } : {}),
        backgroundColor: bg,
        border: { width: font === "display" ? STROKE : 2, style: "solid", color: border },
        borderRadius: 999,
        padding: [Math.round(size * (font === "display" ? 0.45 : 0.35)), padX],
      }}
    >
      <Text
        style={{
          fontFamily: font === "mono" ? FONT_MONO : token("fonts.display"),
          fontSize: size,
          fontWeight: font === "mono" ? 700 : 400,
          letterSpacing: font === "mono" ? size * 0.11 : 0.3,
          lineHeight: 1.15,
          textTransform: "uppercase",
          textAlign: "center",
          color,
        }}
      >
        {label}
      </Text>
    </Column>
  );
}

/**
 * A round sticker: a big number and a label, on a bright fill with an ink
 * outline. The content is centred with padding rather than justifyContent, so
 * it sits right in email too (Outlook draws it square: it has no radius).
 */
export function Sticker({
  value,
  label,
  bg,
  size = 120,
  format,
}: {
  value: string;
  label: string;
  bg: string;
  size?: number;
  format?: Format;
}) {
  const valueSize = Math.round(size * 0.38);
  const labelSize = Math.max(8, Math.round(size * (size < 100 ? 0.078 : 0.085)));
  const contentH = valueSize + 4 + Math.round(labelSize * 1.3);
  const top = Math.max(0, Math.round((size - STROKE * 2 - contentH) / 2));
  return (
    <Column
      style={{
        width: size,
        // In an email the padding is added to the height (content-box), elsewhere it's inside it.
        height: format === "email" ? size - top - STROKE * 2 : size,
        backgroundColor: bg,
        border: { width: STROKE, style: "solid", color: token("colors.border") },
        borderRadius: size,
        padding: [top, 4, 0, 4],
        gap: 4,
      }}
    >
      <Text style={{ fontFamily: token("fonts.display"), fontSize: valueSize, lineHeight: 1, textAlign: "center", color: INK }}>{value}</Text>
      <Text
        style={{
          fontFamily: FONT_MONO,
          fontSize: labelSize,
          fontWeight: 700,
          letterSpacing: size < 100 ? 0.3 : 1,
          lineHeight: 1.3,
          textAlign: "center",
          textTransform: "uppercase",
          color: INK,
        }}
      >
        {label}
      </Text>
    </Column>
  );
}

/** A kicker and a big display heading, at the top of each section. */
export function SectionTitle({ kicker, title, format, size }: { kicker?: string; title: string; format: Format; size?: number }) {
  const fontSize = size ?? (format === "page" ? 64 : format === "email" ? 40 : 40);
  return (
    <Column style={{ gap: format === "page" ? 12 : 8 }}>
      {kicker ? <Eyebrow>{kicker}</Eyebrow> : null}
      <Heading
        level={2}
        style={{
          fontSize,
          ...(format === "page" || format === "email" ? { mobile: { fontSize: Math.round(fontSize * 0.68) } } : {}),
        }}
      >
        {title}
      </Heading>
    </Column>
  );
}

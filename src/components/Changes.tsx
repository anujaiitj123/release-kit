import { Column, Heading, Link, Row, Span, Text, token } from "@hyper-elements/react";
import type { Change, ChangeType, Format, ProjectConfig } from "../model";
import { links } from "../links";
import { FONT_MONO, INK, NBSP, STROKE, TYPE_LABEL, TYPE_ORDER } from "../theme";
import { Pill } from "./Brand";
import { Runs } from "./Runs";

export function groupChanges(changes: Change[]) {
  return TYPE_ORDER.map((type) => ({ type, items: changes.filter((c) => c.type === type) })).filter((g) => g.items.length);
}

/** A filled label in the type's colour: ADDED, FIXED, BREAKING … */
export function TypePill({ type, format }: { type: ChangeType; format: Format }) {
  return <Pill label={TYPE_LABEL[type]} bg={token(`colors.${type}`)} size={format === "document" ? 10 : 11} format={format} />;
}

/** "#412 · @mira-k", linked to the PR and the author's GitHub profile. */
function ChangeMeta({ change, project, format }: { change: Change; project: ProjectConfig; format: Format }) {
  if (!change.pr && !change.author) return null;
  // Keep "@ana-lucia" on one line in browsers (non-breaking hyphen); the PDF and
  // PNG fonts don't have U+2011, so they keep the plain hyphen.
  const handle = (h: string) => (format === "email" || format === "page" ? h.replaceAll("-", "‑") : h);
  const style = { fontFamily: FONT_MONO, fontSize: 12, color: token("colors.muted"), textDecoration: "none" as const };
  return (
    <Span style={{ fontFamily: FONT_MONO, fontSize: 12, color: token("colors.muted") }}>
      {NBSP + NBSP}
      {change.pr ? (
        <Link href={links.pr(project, change.pr)} style={style}>
          {`#${change.pr}`}
        </Link>
      ) : null}
      {change.pr && change.author ? `${NBSP}· ` : null}
      {change.author ? (
        <Link href={links.user(change.author)} style={style}>
          {`@${handle(change.author)}`}
        </Link>
      ) : null}
    </Span>
  );
}

/**
 * One change: a small outlined square in its type's colour, then the text. A
 * Row rather than a List, so the marker carries the type's colour everywhere.
 */
export function ChangeItem({ change, project, format, size = 15 }: { change: Change; project: ProjectConfig; format: Format; size?: number }) {
  const lineHeight = Math.round(size * 1.55);
  const dot = 10;
  return (
    <Row style={{ gap: 12, alignItems: "start" }} stackOnMobile={false}>
      <Column style={{ width: dot, flex: "none", padding: [Math.round((lineHeight - dot) / 2), 0, 0] }}>
        <Column
          style={{
            width: dot,
            height: dot,
            borderRadius: 3,
            backgroundColor: token(`colors.${change.type}`),
            border: { width: 1.5, style: "solid", color: INK },
          }}
        />
      </Column>
      <Text style={{ fontSize: size, lineHeight: `${lineHeight}px` }}>
        <Runs runs={change.text} codeSize={size - 2} />
        <ChangeMeta change={change} project={project} format={format} />
      </Text>
    </Row>
  );
}

function ChangeList({ items, project, format, size, gap }: { items: Change[]; project: ProjectConfig; format: Format; size: number; gap: number }) {
  return (
    <Column style={{ gap }}>
      {items.map((c, i) => (
        <ChangeItem key={i} change={c} project={project} format={format} size={size} />
      ))}
    </Column>
  );
}

function GroupHeader({ type, label, format }: { type: ChangeType; label: string; format: Format }) {
  return (
    <Row style={{ alignItems: "center", justifyContent: "start" }} stackOnMobile={false}>
      <TypePill type={type} format={format} />
      <Text style={{ fontFamily: FONT_MONO, fontSize: 12, fontWeight: 700, color: token("colors.muted"), padding: [0, 0, 0, 12] }}>{label}</Text>
    </Row>
  );
}

/**
 * One group of changes (Added, Fixed …). `limit` shortens it with a "+ N more"
 * link: the email uses it to stay scannable, the page and PDF show every item.
 */
export function ChangeGroup({
  type,
  items,
  project,
  format,
  limit,
  moreHref,
  continued = false,
}: {
  type: ChangeType;
  items: Change[];
  project: ProjectConfig;
  format: Format;
  limit?: number;
  moreHref?: string;
  continued?: boolean;
}) {
  const shown = limit ? items.slice(0, limit) : items;
  const hidden = items.length - shown.length;
  const size = format === "page" ? 16 : format === "email" ? 15 : 12.5;

  return (
    <Column id={format === "page" && !continued ? type : undefined} style={{ gap: format === "page" ? 16 : 10 }}>
      <GroupHeader type={type} format={format} label={continued ? "continued" : `${items.length} ${items.length === 1 ? "change" : "changes"}`} />
      <ChangeList items={shown} project={project} format={format} size={size} gap={format === "page" ? 12 : 7} />
      {hidden > 0 && moreHref ? (
        <Text style={{ fontSize: 14 }}>
          <Link href={moreHref} style={{ fontWeight: 700, color: token("colors.foreground") }}>{`+ ${hidden} more ${TYPE_LABEL[type].toLowerCase()} →`}</Link>
        </Text>
      ) : null}
    </Column>
  );
}

/** Breaking changes get their own callout, with a link to the upgrade guide. */
export function BreakingCallout({ items, project, format }: { items: Change[]; project: ProjectConfig; format: Format }) {
  if (!items.length) return null;
  const size = format === "document" ? 12.5 : 15;
  return (
    <Column
      id={format === "page" ? "breaking" : undefined}
      style={{
        backgroundColor: token("colors.breakingSurface"),
        border: { width: STROKE, style: "solid", color: token("colors.border") },
        borderRadius: 24,
        padding: format === "document" ? 20 : 28,
        gap: format === "document" ? 10 : 14,
      }}
    >
      <GroupHeader type="breaking" format={format} label={`${items.length} ${items.length === 1 ? "change" : "changes"}`} />
      <Heading level={3} style={{ fontSize: format === "document" ? 26 : 36 }}>
        Before you upgrade
      </Heading>
      <ChangeList items={items} project={project} format={format} size={size} gap={7} />
      <Text style={{ fontSize: size, fontWeight: 700 }}>
        <Link href={links.upgrade(project)} style={{ color: token("colors.foreground") }}>
          {format === "document" ? "Read the upgrade guide" : "Read the upgrade guide →"}
        </Link>
      </Text>
    </Column>
  );
}

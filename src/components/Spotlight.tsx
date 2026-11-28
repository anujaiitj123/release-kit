import { Column, Grid, Heading, Link, Row, Text, token } from "@hyper-elements/react";
import type { Change, ChangeType, Format, ProjectConfig, Release } from "../model";
import { links } from "../links";
import { flavour, FONT_MONO, INK, STROKE } from "../theme";
import { Runs } from "./Runs";

/** Which of a person's changes to quote: the most user-visible first. */
const PRIORITY: ChangeType[] = ["breaking", "added", "performance", "security", "changed", "fixed", "deprecated", "removed"];

export interface Spot {
  handle: string;
  changes: Change[];
  top: Change;
  types: ChangeType[];
}

/** Everyone who shipped something in this release, most changes first. */
export function spotlight(release: Release): Spot[] {
  return release.contributors
    .map((handle) => {
      const changes = release.changes.filter((c) => c.author === handle);
      const sorted = [...changes].sort((a, b) => PRIORITY.indexOf(a.type) - PRIORITY.indexOf(b.type));
      return { handle, changes, top: sorted[0], types: [...new Set(sorted.map((c) => c.type))] };
    })
    .filter((s) => s.changes.length)
    .sort((a, b) => b.changes.length - a.changes.length);
}

/** Initials in a bright circle: no avatar images to fetch, in any format. */
function Avatar({ handle, index, size }: { handle: string; index: number; size: number }) {
  const initials = handle.replace(/[^a-z0-9]/gi, "").slice(0, 2).toUpperCase();
  return (
    <Column
      style={{
        width: size,
        height: size,
        flex: "none",
        backgroundColor: flavour(index),
        border: { width: STROKE, style: "solid", color: INK },
        borderRadius: size,
        padding: [Math.round((size - STROKE * 2 - size * 0.42) / 2), 0, 0, 0],
      }}
    >
      <Text style={{ fontFamily: token("fonts.display"), fontSize: Math.round(size * 0.42), lineHeight: 1, textAlign: "center", color: INK }}>{initials}</Text>
    </Column>
  );
}

function SpotCard({ spot, index, project, format }: { spot: Spot; index: number; project: ProjectConfig; format: Format }) {
  const small = format === "document";
  const count = `${spot.changes.length} ${spot.changes.length === 1 ? "change" : "changes"}`;
  return (
    <Column style={{ apply: ["card"], padding: small ? 18 : 26, gap: small ? 10 : 14 }}>
      <Row style={{ alignItems: "center", justifyContent: "start" }} stackOnMobile={false}>
        <Avatar handle={spot.handle} index={index} size={small ? 40 : 56} />
        <Column style={{ gap: 4, padding: [0, 0, 0, small ? 12 : 16] }}>
          <Text style={{ fontFamily: token("fonts.display"), fontSize: small ? 18 : 26, lineHeight: 1, textTransform: "uppercase" }}>
            <Link href={links.user(spot.handle)} style={{ color: token("colors.foreground"), textDecoration: "none" }}>
              {`@${spot.handle}`}
            </Link>
          </Text>
          <Text style={{ fontFamily: FONT_MONO, fontSize: small ? 10 : 12, fontWeight: 700, color: token("colors.muted"), letterSpacing: 1 }}>
            {count.toUpperCase()}
          </Text>
        </Column>
      </Row>
      <Text style={{ fontSize: small ? 12 : 15, lineHeight: 1.55 }}>
        <Runs runs={spot.top.text} codeSize={small ? 11 : 13} />
      </Text>
      {format === "page" ? (
        <Text style={{ fontSize: 14, fontWeight: 700 }}>
          <Link href={links.prsBy(project, spot.handle)} style={{ color: token("colors.foreground") }}>
            See their pull requests →
          </Link>
        </Text>
      ) : null}
    </Column>
  );
}

/**
 * Contributor spotlight: one card per person, built from the changelog's own
 * @handles. Each quotes their most user-visible change, so nothing is invented.
 */
export function Spotlight({ release, project, format }: { release: Release; project: ProjectConfig; format: Format }) {
  const spots = spotlight(release);
  if (!spots.length) return null;

  // Email: one compact line each.
  if (format === "email") {
    return (
      <Column style={{ gap: 14 }}>
        {spots.map((s, i) => (
          <Row key={s.handle} style={{ alignItems: "center" }} stackOnMobile={false}>
            <Avatar handle={s.handle} index={i} size={40} />
            <Text style={{ fontSize: 15, lineHeight: 1.45, padding: [0, 0, 0, 14] }}>
              <Link href={links.user(s.handle)} style={{ fontWeight: 700, color: token("colors.foreground") }}>{`@${s.handle}`}</Link>
              {` shipped ${s.changes.length} ${s.changes.length === 1 ? "change" : "changes"}, including: `}
              <Runs runs={s.top.text} codeSize={13} />
            </Text>
          </Row>
        ))}
      </Column>
    );
  }

  return (
    <Grid columns={3} style={{ gap: format === "page" ? 20 : 12, alignItems: "stretch" }}>
      {spots.map((s, i) => (
        <SpotCard key={s.handle} spot={s} index={i} project={project} format={format} />
      ))}
    </Grid>
  );
}

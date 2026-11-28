import { Canvas, Column, Heading, Row, Span, Text, token } from "@hyper-elements/react";
import type { KitProps } from "../model";
import { formatDate } from "../links";
import { createTheme, flavour, FONT_MONO, type Mode } from "../theme";
import { Pill, Wordmark } from "../components/Brand";
import { StatStickers } from "../components/Stats";
import { Headline } from "../components/Hero";

const muted = token("colors.muted");

/** The highlights as bright pills, like flavour names on a shelf. */
function FlavourPills({ release, size }: KitProps & { size: number }) {
  return (
    <Row style={{ justifyContent: "start", alignItems: "center", flexWrap: "wrap", gap: 12 }} stackOnMobile={false}>
      {release.highlights.slice(0, 3).map((h, i) => (
        <Pill key={h.title} label={h.title} bg={flavour(i)} font="display" size={size} />
      ))}
    </Row>
  );
}

function TopBar({ project, release, size }: KitProps & { size: number }) {
  return (
    <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
      <Wordmark project={project} size={size} />
      <Text style={{ fontFamily: FONT_MONO, fontSize: Math.round(size * 0.62), fontWeight: 700, color: muted, letterSpacing: 2, textAlign: "right" }}>
        {formatDate(release.date).toUpperCase()}
      </Text>
    </Row>
  );
}

/** 1200 × 630: Open Graph / X / LinkedIn link preview for the release. */
export function ReleaseCard({ project, release, mode = "light" }: KitProps & { mode?: Mode }) {
  const theme = createTheme(project.accent, mode);
  return (
    <Canvas
      theme={theme}
      width={1200}
      height={630}
      title={`${project.name} ${release.version}`}
      style={{ padding: 56, justifyContent: "space-between", backgroundColor: token("colors.background"), color: token("colors.foreground") }}
    >
      <TopBar project={project} release={release} size={32} />

      <Row style={{ gap: 32, alignItems: "center" }}>
        <Column style={{ gap: 14, width: 600, flex: "none" }}>
          <Row style={{ justifyContent: "start" }}>
            <Pill label="New release" bg={token("colors.primary")} size={16} />
          </Row>
          <Heading level={1} style={{ fontSize: 196, lineHeight: 0.9 }}>
            <Span style={{ color: token("colors.primary") }}>v</Span>
            {release.version}
          </Heading>
          {release.codename ? (
            <Text style={{ fontFamily: FONT_MONO, fontSize: 26, fontWeight: 700, color: muted }}>{`“${release.codename.toUpperCase()}”`}</Text>
          ) : null}
        </Column>
        <Column style={{ flex: "none" }}>
          <StatStickers release={release} format="card" size={142} gap={14} />
        </Column>
      </Row>

      <FlavourPills project={project} release={release} size={26} />
    </Canvas>
  );
}

/** 1080 × 1080: a square post for LinkedIn, Instagram or Mastodon. */
export function ReleaseSquare({ project, release, mode = "light" }: KitProps & { mode?: Mode }) {
  const theme = createTheme(project.accent, mode);
  return (
    <Canvas
      theme={theme}
      width={1080}
      height={1080}
      title={`${project.name} ${release.version}`}
      style={{ padding: 72, justifyContent: "space-between", backgroundColor: token("colors.background"), color: token("colors.foreground") }}
    >
      <TopBar project={project} release={release} size={34} />

      <Column style={{ gap: 26 }}>
        <Row style={{ justifyContent: "start" }}>
          <Pill label="New release" bg={token("colors.primary")} size={18} />
        </Row>
        <Headline project={project} release={release} format="card" size={176} />
      </Column>

      <Column style={{ gap: 34 }}>
        <StatStickers release={release} format="card" size={168} gap={20} />
        <FlavourPills project={project} release={release} size={30} />
      </Column>
    </Canvas>
  );
}

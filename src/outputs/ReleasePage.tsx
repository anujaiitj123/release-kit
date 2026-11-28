import { Button, Column, Divider, Link, Menu, Page, Row, Section, Span, Text, token } from "@hyper-elements/react";
import type { KitProps, Release } from "../model";
import { formatDate, links } from "../links";
import { WEB_FONTS } from "../fonts";
import { createTheme, FLAVOURS, FONT_MONO, INK, ON_FLAVOUR, SEP, STROKE, TYPE_LABEL, type Mode } from "../theme";
import { Eyebrow, Pill, SectionTitle, Wordmark } from "../components/Brand";
import { Hero } from "../components/Hero";
import { InstallBlock } from "../components/Install";
import { ChangeBar, ChangeLegend, StatStickers } from "../components/Stats";
import { Ticker } from "../components/Ticker";
import { Highlights } from "../components/Highlights";
import { Numbers } from "../components/Numbers";
import { BreakingCallout, ChangeGroup, groupChanges } from "../components/Changes";
import { Spotlight } from "../components/Spotlight";
import { CommunityTiles, Newsletter } from "../components/Community";

const WIDTH = 1200;
const PAD: [number, number] = [0, 40];
const rule = (color: unknown = token("colors.border")) => ({ width: STROKE, style: "solid" as const, color: color as string });

/** The web changelog page: the whole release, the people behind it, and where to go next. */
export function ReleasePage({ project, release, history = [], mode = "light" }: KitProps & { history?: Release[]; mode?: Mode }) {
  const theme = createTheme(project.accent, mode);
  const groups = groupChanges(release.changes).filter((g) => g.type !== "breaking");
  const breaking = release.changes.filter((c) => c.type === "breaking");
  const older = history.filter((r) => r.version !== release.version).slice(0, 5);
  const band = { padding: [80, PAD[1]] as [number, number], gap: 40, mobile: { padding: [48, 20] as [number, number], gap: 28 } };

  return (
    <Page
      theme={theme}
      fonts={WEB_FONTS}
      width={WIDTH}
      breakpoints={{ mobile: 760 }}
      title={`${project.name} ${release.version}${release.codename ? ` “${release.codename}”` : ""} — Release notes`}
      description={release.summaryPlain ?? `${project.name} ${release.version} release notes`}
      lang="en"
      style={{ gap: 0 }}
    >
      {/* Nav */}
      <Section style={{ padding: [18, PAD[1]], border: { bottom: rule() }, mobile: { padding: [14, 20] } }}>
        <Row style={{ alignItems: "center", justifyContent: "space-between" }} stackOnMobile={false}>
          <Row style={{ alignItems: "center", justifyContent: "start", gap: 14 }} stackOnMobile={false}>
            <Wordmark project={project} size={26} href={project.website} />
            <Pill label={`New · v${release.version}`} bg={FLAVOURS.sun} size={11} hidden={{ mobile: true }} />
          </Row>
          <Menu
            items={[
              { text: "Docs", href: project.docsUrl },
              { text: "Changelog", href: `${project.website.replace(/\/$/, "")}/changelog` },
              { text: "GitHub", href: links.repo(project) },
            ]}
            separator=" "
            hidden={{ mobile: true }}
            style={{ fontSize: 15, fontWeight: 700, color: token("colors.foreground"), justifyContent: "end", flex: "none" }}
          />
        </Row>
      </Section>

      {/* Hero */}
      <Section style={{ padding: [72, PAD[1], 72], mobile: { padding: [40, 20, 44] } }}>
        <Row style={{ gap: 56, alignItems: "center" }}>
          <Column style={{ gap: 32 }}>
            <Hero project={project} release={release} format="page" />
            <Row style={{ gap: 12, justifyContent: "start" }}>
              <Button href={links.upgrade(project)} style={{ flex: "none" }}>
                Read the upgrade guide
              </Button>
              <Button href={links.release(project, release)} variant="ghost" style={{ flex: "none" }}>
                View on GitHub
              </Button>
            </Row>
          </Column>
          <Column style={{ width: 380, gap: 22, flex: "none", mobile: { width: "100%" } }}>
            <StatStickers release={release} format="page" size={112} gap={22} />
            <InstallBlock project={project} release={release} format="page" />
            <Column style={{ gap: 10 }} hidden={{ mobile: true }}>
              <ChangeBar release={release} format="page" mode={mode} width={380} height={14} />
              <ChangeLegend release={release} mode={mode} size={12} />
            </Column>
          </Column>
        </Row>
      </Section>

      {/* Marquee */}
      <Section style={{ padding: 0, backgroundColor: token("colors.band"), border: { top: rule(), bottom: rule() } }}>
        <Ticker release={release} format="page" accent={project.accent} />
      </Section>

      {/* What's new: the flavour boxes */}
      {release.highlights.length ? (
        <Section style={band}>
          <SectionTitle kicker="Top of the box" title={`What’s new in ${release.version}`} format="page" />
          <Highlights highlights={release.highlights} format="page" accent={project.accent} />
        </Section>
      ) : null}

      {/* By the numbers */}
      {release.numbers.length ? (
        <Section
          tokens={{ colors: ON_FLAVOUR }}
          style={{ ...band, backgroundColor: FLAVOURS.sun, border: { top: rule(INK), bottom: rule(INK) } }}
        >
          <SectionTitle kicker="Why you’ll want it" title="By the numbers" format="page" />
          <Numbers numbers={release.numbers} format="page" />
        </Section>
      ) : null}

      {/* Every change, with a side table of contents */}
      <Section style={band}>
        <SectionTitle kicker="The full list" title="Everything in this release" format="page" />
        <Row style={{ gap: 56, alignItems: "start" }}>
          <Column style={{ width: 240, gap: 10, flex: "none" }} hidden={{ mobile: true }}>
            <Eyebrow>On this page</Eyebrow>
            {breaking.length ? (
              <Text style={{ fontSize: 15, fontWeight: 700 }}>
                <Link href="#breaking" style={{ color: token("colors.foreground"), textDecoration: "none" }}>
                  <Span style={{ backgroundColor: token("colors.breaking"), color: INK }}>{` Breaking `}</Span>
                  {` ${breaking.length}`}
                </Link>
              </Text>
            ) : null}
            {groups.map((g) => (
              <Text key={g.type} style={{ fontSize: 15, fontWeight: 500 }}>
                <Link href={`#${g.type}`} style={{ color: token("colors.foreground"), textDecoration: "none" }}>
                  {`${TYPE_LABEL[g.type]}  `}
                  <Span style={{ fontFamily: FONT_MONO, fontSize: 13, color: token("colors.muted") }}>{String(g.items.length)}</Span>
                </Link>
              </Text>
            ))}
            <Text style={{ fontSize: 14, padding: [8, 0, 0, 0] }}>
              <Link href={links.compare(project, release)} style={{ color: token("colors.muted") }}>
                {release.previousVersion ? `Diff vs v${release.previousVersion} ↗` : "All commits ↗"}
              </Link>
            </Text>
          </Column>
          <Column style={{ gap: 44 }}>
            <BreakingCallout items={breaking} project={project} format="page" />
            {groups.map((g) => (
              <ChangeGroup key={g.type} type={g.type} items={g.items} project={project} format="page" />
            ))}
          </Column>
        </Row>
      </Section>

      {/* Contributor spotlight */}
      {release.contributors.length ? (
        <Section style={{ ...band, backgroundColor: token("colors.surface"), border: { top: rule(), bottom: rule() } }}>
          <SectionTitle kicker="The people who shipped it" title="Contributor spotlight" format="page" />
          <Spotlight release={release} project={project} format="page" />
          <Text style={{ color: token("colors.muted"), fontWeight: 500 }}>
            {"Want your name here next release? "}
            <Link href={`${links.repo(project)}/blob/main/CONTRIBUTING.md`} style={{ color: token("colors.foreground"), fontWeight: 700 }}>
              Read the contributing guide
            </Link>
            {"."}
          </Text>
        </Section>
      ) : null}

      {/* Community */}
      {project.community.length ? (
        <Section style={band}>
          <SectionTitle kicker="How fast can you ship?" title="Join the crew" format="page" />
          <CommunityTiles project={project} format="page" />
        </Section>
      ) : null}

      {/* Newsletter, on an inverted band */}
      {project.newsletter ? (
        <Section style={{ ...band, backgroundColor: token("colors.band"), gap: 24 }}>
          <Row style={{ gap: 48, alignItems: "center" }}>
            <Column style={{ gap: 12 }}>
              <Text style={{ fontFamily: token("fonts.display"), fontSize: 64, lineHeight: 0.95, textTransform: "uppercase", color: token("colors.bandText"), mobile: { fontSize: 42 } }}>
                Get the inside scoop!
              </Text>
              <Text style={{ fontSize: 18, fontWeight: 500, color: token("colors.bandText") }}>{`Every ${project.name} release, in your inbox the day it ships.`}</Text>
            </Column>
            <Column style={{ width: 520, mobile: { width: "100%" } }}>
              <Newsletter project={project} />
            </Column>
          </Row>
        </Section>
      ) : null}

      {/* Release history */}
      {older.length ? (
        <Section style={{ padding: [56, PAD[1], 16], gap: 6, mobile: { padding: [40, 20, 8] } }}>
          <Eyebrow>Previous releases</Eyebrow>
          {older.map((r) => (
            <Row key={r.version} style={{ gap: 24, alignItems: "center", padding: [14, 0], border: { bottom: { width: 1, style: "solid", color: token("colors.hairline") } } }} stackOnMobile={false}>
              <Text style={{ fontFamily: token("fonts.display"), fontSize: 30, lineHeight: 1, width: 130, flex: "none" }}>
                <Link href={links.notes(project, r)} style={{ color: token("colors.foreground"), textDecoration: "none" }}>{`v${r.version}`}</Link>
              </Text>
              <Text style={{ color: token("colors.muted"), fontSize: 15, fontWeight: 500 }}>
                {formatDate(r.date)}
                {r.codename ? <Span>{`${SEP}“${r.codename}”`}</Span> : null}
                <Span>{`${SEP}${r.changes.length} ${r.changes.length === 1 ? "change" : "changes"}`}</Span>
              </Text>
            </Row>
          ))}
        </Section>
      ) : null}

      <Section style={{ padding: [32, PAD[1], 48], gap: 16, mobile: { padding: [24, 20, 32] } }}>
        <Divider style={{ borderTop: { width: STROKE, style: "solid", color: token("colors.border") } }} />
        <Row style={{ justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontSize: 13, color: token("colors.muted") }}>{`© ${new Date().getUTCFullYear()} ${project.company}`}</Text>
          <Text style={{ fontSize: 13, color: token("colors.muted"), textAlign: "right", mobile: { textAlign: "left" } }}>
            {"Generated from CHANGELOG.md with "}
            <Link href="https://github.com/hyper-elements/hyper-elements" style={{ color: token("colors.muted") }}>
              Hyper Elements
            </Link>
          </Text>
        </Row>
      </Section>
    </Page>
  );
}

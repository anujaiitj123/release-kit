import { Button, Column, Email, Link, MergeTag, Row, Section, Text, token } from "@hyper-elements/react";
import type { KitProps } from "../model";
import { links } from "../links";
import { WEB_FONTS } from "../fonts";
import { createTheme, FLAVOURS, INK, NBSP, ON_FLAVOUR, STROKE, type Mode } from "../theme";
import { SectionTitle, Wordmark } from "../components/Brand";
import { Hero } from "../components/Hero";
import { InstallBlock } from "../components/Install";
import { ChangeBar, ChangeLegend, StatStickers } from "../components/Stats";
import { Ticker } from "../components/Ticker";
import { Highlights } from "../components/Highlights";
import { Numbers } from "../components/Numbers";
import { BreakingCallout, ChangeGroup, groupChanges } from "../components/Changes";
import { Spotlight } from "../components/Spotlight";
import { CommunityTiles } from "../components/Community";

const WIDTH = 600;
const PAD = 32;
const inner = (top: number, bottom: number) => ({ padding: [top, PAD, bottom] as [number, number, number], mobile: { padding: [top, 20, bottom] as [number, number, number] } });

/**
 * The announcement email: curated, not exhaustive. Highlights, numbers and
 * breaking changes in full; every other group cut to 3 items with a link to
 * the page.
 */
export function ReleaseEmail({ project, release, mode = "light" }: KitProps & { mode?: Mode }) {
  const theme = createTheme(project.accent, mode);
  const groups = groupChanges(release.changes).filter((g) => g.type !== "breaking");
  const breaking = release.changes.filter((c) => c.type === "breaking");
  const notes = links.notes(project, release);
  const rule = { width: STROKE, style: "solid" as const, color: token("colors.border") };

  return (
    <Email
      theme={theme}
      fonts={WEB_FONTS}
      width={WIDTH}
      title={`${project.name} ${release.version}${release.codename ? ` “${release.codename}”` : ""}`}
      previewText={release.summaryPlain ?? `${project.name} ${release.version} is out.`}
      style={{ gap: 0 }}
    >
      <Section style={inner(28, 8)}>
        <Row style={{ alignItems: "center" }} stackOnMobile={false}>
          <Column>
            <Wordmark project={project} size={22} href={project.website} />
          </Column>
          <Text style={{ textAlign: "right", fontSize: 13, fontWeight: 500 }}>
            <Link href={notes} style={{ color: token("colors.muted") }}>
              View in browser
            </Link>
          </Text>
        </Row>
      </Section>

      <Section style={{ ...inner(28, 32), gap: 26 }}>
        <Hero project={project} release={release} format="email" />
        <Button href={links.upgrade(project)} style={{ alignSelf: "start" }}>
          Read the upgrade guide
        </Button>
        <StatStickers release={release} format="email" size={112} gap={16} />
        <InstallBlock project={project} release={release} format="email" size={14} />
        <Column style={{ gap: 10 }}>
          <ChangeBar release={release} format="email" mode={mode} width={WIDTH - PAD * 2} height={10} />
          <ChangeLegend release={release} mode={mode} size={11} />
        </Column>
      </Section>

      <Section style={{ padding: [16, 20], backgroundColor: token("colors.band"), border: { top: rule, bottom: rule } }}>
        <Ticker release={release} format="email" accent={project.accent} />
      </Section>

      {release.highlights.length ? (
        <Section style={{ ...inner(36, 28), gap: 20 }}>
          <SectionTitle kicker="Top of the box" title="What’s new" format="email" />
          <Highlights highlights={release.highlights} format="email" accent={project.accent} />
        </Section>
      ) : null}

      {release.numbers.length ? (
        <Section
          tokens={{ colors: ON_FLAVOUR }}
          style={{ ...inner(32, 32), gap: 20, backgroundColor: FLAVOURS.sun, border: { top: { ...rule, color: INK }, bottom: { ...rule, color: INK } } }}
        >
          <SectionTitle kicker="Why you’ll want it" title="By the numbers" format="email" />
          <Numbers numbers={release.numbers} format="email" />
        </Section>
      ) : null}

      {breaking.length ? (
        <Section style={inner(32, 8)}>
          <BreakingCallout items={breaking} project={project} format="email" />
        </Section>
      ) : null}

      <Section style={{ ...inner(32, 28), gap: 26 }}>
        <SectionTitle kicker="The rest of the box" title="Everything else" format="email" />
        {groups.map((g) => (
          <ChangeGroup key={g.type} type={g.type} items={g.items} project={project} format="email" limit={3} moreHref={notes} />
        ))}
        <Button href={notes} variant="ghost" style={{ alignSelf: "start" }}>
          Read the full release notes
        </Button>
      </Section>

      {release.contributors.length ? (
        <Section style={{ ...inner(32, 32), gap: 20, backgroundColor: token("colors.surface"), border: { top: rule, bottom: rule } }}>
          <SectionTitle kicker="The people who shipped it" title="Contributor spotlight" format="email" />
          <Spotlight release={release} project={project} format="email" />
        </Section>
      ) : null}

      {project.community.length ? (
        <Section style={{ ...inner(32, 32), gap: 20 }}>
          <SectionTitle kicker="How fast can you ship?" title="Join the crew" format="email" />
          <CommunityTiles project={project} format="email" />
        </Section>
      ) : null}

      <Section style={{ ...inner(24, 40), gap: 8 }}>
        <Text style={{ fontSize: 12, color: token("colors.muted"), lineHeight: 1.6 }}>
          {`You’re getting this because you subscribed to ${project.name} release announcements.${NBSP}`}
          <Link href="{{unsubscribe_url}}" style={{ color: token("colors.muted") }}>
            Unsubscribe
          </Link>
          {" · "}
          <Link href={project.website} style={{ color: token("colors.muted") }}>
            {project.website.replace(/^https?:\/\//, "")}
          </Link>
        </Text>
        <Text style={{ fontSize: 12, color: token("colors.muted") }}>{project.address}</Text>
        <Text style={{ fontSize: 12, color: token("colors.muted") }}>
          {"Sent to "}
          <MergeTag name="email" />
        </Text>
      </Section>
    </Email>
  );
}

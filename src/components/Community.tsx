import { Button, Column, Grid, Heading, Html, Link, Row, Text, token } from "@hyper-elements/react";
import type { CommunityLink, Format, ProjectConfig } from "../model";
import { escapeHtml } from "../links";
import { flavour, FONT_BODY, INK, NBSP, ON_FLAVOUR, STROKE } from "../theme";

function Tile({ link, index, format }: { link: CommunityLink; index: number; format: Format }) {
  return (
    <Column
      tokens={{ colors: ON_FLAVOUR }}
      style={{
        backgroundColor: flavour(index + 2),
        border: { width: STROKE, style: "solid", color: INK },
        borderRadius: 24,
        padding: format === "email" ? 20 : 26,
        gap: 8,
      }}
    >
      <Heading level={3} style={{ fontSize: format === "email" ? 24 : 30, color: INK }}>
        <Link href={link.href} style={{ color: INK, textDecoration: "none" }}>
          {`${link.label}${NBSP}→`}
        </Link>
      </Heading>
      <Text style={{ fontSize: format === "email" ? 14 : 15, fontWeight: 500, color: INK }}>{link.note}</Text>
    </Column>
  );
}

/** "Join the crew": bright tiles linking to the project's community. */
export function CommunityTiles({ project, format }: { project: ProjectConfig; format: Format }) {
  const items = project.community.slice(0, 4);
  if (!items.length) return null;

  if (format === "email") {
    const rows = [items.slice(0, 2), items.slice(2, 4)].filter((r) => r.length);
    return (
      <Column style={{ gap: 12 }}>
        {rows.map((row, r) => (
          <Row key={r} style={{ gap: 12 }}>
            {row.map((l, i) => (
              <Tile key={l.href} link={l} index={r * 2 + i} format={format} />
            ))}
          </Row>
        ))}
      </Column>
    );
  }

  return (
    <Grid columns={items.length} style={{ gap: 20, alignItems: "stretch" }}>
      {items.map((l, i) => (
        <Tile key={l.href} link={l} index={i} format={format} />
      ))}
    </Grid>
  );
}

/**
 * The newsletter signup, on the web page only. With `newsletter.action` it's a
 * real form that POSTs the email to your provider; with only `newsletter.url`,
 * a button to your signup page.
 */
export function Newsletter({ project }: { project: ProjectConfig }) {
  const n = project.newsletter;
  if (!n?.action && !n?.url) return null;

  if (!n.action) {
    return (
      <Row style={{ justifyContent: "start" }}>
        <Button href={n.url!} style={{ flex: "none" }}>
          Subscribe to release notes
        </Button>
      </Row>
    );
  }

  const field = escapeHtml(n.field ?? "email");
  const accent = escapeHtml(project.accent);
  // FONT_BODY is our own constant: written into <style> as is (entities aren't decoded there).
  const html = `<style>
.rk-form{display:flex;gap:10px;flex-wrap:wrap;max-width:560px}
.rk-form input{flex:1 1 240px;min-width:0;font:500 16px ${FONT_BODY};padding:15px 22px;border-radius:999px;border:${STROKE}px solid var(--colors-bandText);background:transparent;color:var(--colors-bandText);outline:none}
.rk-form input::placeholder{color:var(--colors-bandText);opacity:.6}
.rk-form input:focus{box-shadow:0 0 0 4px ${accent}66}
.rk-form button{font:700 15px ${FONT_BODY};padding:15px 26px;border-radius:999px;border:${STROKE}px solid ${INK};background:${accent};color:${INK};cursor:pointer}
.rk-form button:hover{filter:brightness(1.08)}
.rk-form small{flex-basis:100%;font:500 13px ${FONT_BODY};color:var(--colors-bandText);opacity:.7}
</style><form class="rk-form" action="${escapeHtml(n.action)}" method="post" target="_blank">
<label for="rk-email" style="position:absolute;left:-9999px">Email address</label>
<input id="rk-email" type="email" name="${field}" placeholder="you@company.com" required autocomplete="email">
<button type="submit">Subscribe</button>
<small>One email per release. Unsubscribe anytime.</small>
</form>`;
  return <Html html={html} text={`Subscribe to ${project.name} release notes`} />;
}

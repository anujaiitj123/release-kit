import { Html, Text, token } from "@hyper-elements/react";
import type { Format, Release } from "../model";
import { escapeHtml } from "../links";
import { FONT_DISPLAY } from "../theme";

/** What scrolls past: the version, each highlight, and the release's totals. */
export function tickerItems(release: Release) {
  return [
    `v${release.version}`,
    ...release.highlights.map((h) => h.title),
    `${release.changes.length} changes`,
    `${release.contributors.length} contributors`,
    ...(release.codename ? [release.codename] : []),
  ].map((s) => s.toUpperCase());
}

/**
 * A marquee band of the release's headlines. On the page it scrolls (CSS only,
 * paused for prefers-reduced-motion and on hover); in an email, where
 * animation isn't reliable, it's one static line.
 */
export function Ticker({ release, format, accent }: { release: Release; format: Format; accent: string }) {
  const items = tickerItems(release);

  if (format === "email") {
    return (
      <Text style={{ fontFamily: token("fonts.display"), fontSize: 22, lineHeight: 1.4, letterSpacing: 0.5, color: token("colors.bandText"), textAlign: "center" }}>
        {items.join("  ✦  ")}
      </Text>
    );
  }

  // Two copies of the run, translated by -50%, make a seamless loop.
  const run = items.map((t) => `<span>${escapeHtml(t)}</span><span class="rk-star" aria-hidden="true">✦</span>`).join("");
  const html = `<style>
.rk-marquee{overflow:hidden;white-space:nowrap;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.rk-track{display:inline-flex;align-items:center;gap:28px;padding:18px 0;animation:rk-scroll 38s linear infinite;font-family:Anton,Impact,sans-serif;font-size:44px;line-height:1;letter-spacing:.5px;text-transform:uppercase;color:var(--colors-bandText)}
.rk-track span{display:inline-block}
.rk-star{color:${escapeHtml(accent)};font-size:30px}
.rk-marquee:hover .rk-track{animation-play-state:paused}
@keyframes rk-scroll{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.rk-track{animation:none}}
@media (max-width:760px){.rk-track{font-size:30px;gap:20px;padding:14px 0}}
</style><div class="rk-marquee" role="marquee" aria-label="${escapeHtml(items.join(", "))}"><div class="rk-track">${run}${run}</div></div>`;
  return <Html html={html} text={items.join(" · ")} />;
}

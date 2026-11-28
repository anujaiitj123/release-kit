# Release Kit

**Write your release notes once in `CHANGELOG.md` and get a launch-day kit: an announcement email, a web changelog page, A4 PDF release notes and social cards.** It's all built with one command, in a loud, packaging-style design that people actually read.

Built with [Hyper Elements](https://github.com/hyper-elements/hyper-elements). One set of React components renders all four outputs, and switching between light and dark is a single flag.

![One CHANGELOG.md, four outputs](docs/hero.png)

```bash
npm install
npm run build      # → out/light/*  and  out/dark/*
```

| Output | File | What it's for |
| --- | --- | --- |
| Web page | `index.html` | The full changelog page: hero, scrolling marquee, highlight "flavour boxes", stats, every change with a table of contents, contributor spotlight, community tiles, a newsletter signup form and release history. It's responsive. |
| Email | `email.html` + `email.txt` | The announcement to subscribers. It's curated: highlights, numbers and breaking changes in full, every other group shortened to 3 items with "+ N more", and a short contributor spotlight. |
| PDF | `release-notes-v2.4.0.pdf` | A4 release notes for customers, auditors or a release archive. Pages are split automatically and numbered "Page X of Y". |
| Social cards | `card.png` (1200×630), `card-square.png` (1080×1080) | Open Graph / X link preview and a square post for LinkedIn, Instagram or Mastodon. |

The `examples/` folder has every output already built, so you can open them without installing anything.

---

## What's in the kit

- **A hero you can't miss.** The headline is a condensed display face ("LANYARD **2.4.0** IS HERE!") with round stat stickers for changes, authors and breaking changes. The web page adds a copy-to-clipboard install command.
- **Marquee.** A band of the release's headlines that scrolls on the web page (CSS only; it pauses on hover and respects `prefers-reduced-motion`). In the email it's a single static line.
- **Flavour boxes.** Each highlight gets its own bright card with a big number and a NEW! pill, set in a grid on the page, stacked in the email and as wide cards in the PDF.
- **By the numbers.** An optional `### By the numbers` changelog section becomes a band of big stats.
- **Before you upgrade.** Breaking changes get their own callout, with a link to the upgrade guide.
- **Every change.** Changes are grouped by type with colour-coded pills, and each one links to its PR and author. On the page, a table of contents sits beside them. In the email each group is cut to 3 items.
- **Contributor spotlight.** Each `@handle` in the changelog gets a card with an initials avatar, their number of changes, their most user-visible change and a link to their merged PRs. Everything comes from the changelog, so nothing is invented.
- **Join the crew.** Community tiles (Discussions, Discord, good first issues, star on GitHub) come from the config.
- **Newsletter signup.** The web page gets a real `<form>` that POSTs to your provider (Buttondown, Mailchimp, ConvertKit…), or a plain button if you only give a URL.
- **Light and dark.** Everything renders in both, using one theme with a `mode` switch.

---

## How Hyper Elements is used

This template is built around Hyper Elements' main feature: **one component tree, four roots.**

```
CHANGELOG.md ──parse──► Release ──► shared components ──┬─► <Email>     → render()       → email.html + email.txt
  (Keep a Changelog)      (typed)   Hero, Highlights,     ├─► <Page>      → render()       → index.html
                                    Numbers, Changes,     ├─► <Document>  → renderPdf()    → release-notes.pdf
                                    Spotlight, Stickers…  └─► <Canvas>    → renderImage()  → card.png, card-square.png
```

**Shared components (`src/components/`).** Each one takes a `format` prop and changes only what that format needs:

- **`Sticker`** is a circle drawn from a `Column` with a radius, centred with padding rather than `justifyContent` so it works in email too. In email it subtracts the padding from its height, because email boxes are content-box. Classic Outlook draws it square, since it has no border radius, and that's fine.
- **`ChangeBar`**, the stacked "changes by type" bar, is drawn as an `Svg` of outlined `Rect`s on the page, in the PDF and in the PNGs, and as a `Row` of sized `Column`s in the email, which can't show SVG.
- **`Highlights`** uses a `Grid columns={3}` on the page, stacked boxes in the email, and wide rows in the PDF, so code samples never get hyphenated.
- **`Ticker`** is an `Html` block with CSS animation on the page and a plain `Text` line in the email.
- **`Pill`** gets a computed `width` in the email only, because classic Outlook can't size a box to its text. The email-client checks flagged this, and the same rule fixed the buttons.
- **`Runs`** turns the changelog's inline markdown (`` `code` ``, `**bold**`, `[links](…)`) into `Span` and `Link` elements, so code formatting looks the same in all four outputs.

**One theme (`src/theme.ts`).**

- `defineTheme()` sets the palette, the fonts (Anton for display, DM Sans for body, JetBrains Mono for code), a heading type scale, pill-shaped Buttons with a `ghost` variant, and named `card` / `eyebrow` styles.
- `createTheme(accent, mode)` uses `extendTheme()` to apply the project's accent colour and the light or dark palette.
- Bright surfaces use a `tokens={ON_FLAVOUR}` override, so their text stays ink-coloured in both modes.
- `formats.email` swaps in a display stack that starts with Impact. Classic Outlook reads only the first font of a stack, and with Anton first it would fall back to Times.

**Format-specific features**

- **Email:** `previewText`, a `MergeTag` and an unsubscribe merge-tag link, plain-text output from `render()`, and `mobile` styles.
- **Page:** a `Menu` nav that hides on phones, `id` anchors for the table of contents, `breakpoints` and `hidden={{ mobile: true }}`. `Html` blocks add the marquee, the copy button and the newsletter form, and they read the theme's CSS custom properties (`var(--colors-bandText)`).
- **PDF:** `Document.Page`, `PageHeader`, `PageFooter` and `<PageNumber />` / `<PageNumber total />`. A `Document` doesn't flow content onto new pages, so `paginate()` lays out the blocks by estimated height. It splits change groups between items and marks the second part "continued". The build then calls `render()`, checks the diagnostics for `document/overflow`, and repaginates with a smaller height budget until every page fits.
- **Canvas:** `renderImage()` with local font files from `@fontsource`, so it needs no network and no browser.

**Checks, in the editor and in CI.**

- `npm run check` runs `validate()` on all 10 designs (5 outputs × 2 themes). The email also gets the `@hyper-elements/email-clients` plugin, which checks what classic Outlook, Gmail, Apple Mail and others remove or change. The script exits with code 1 on errors, so it can block a release. It currently reports **0 errors and 0 warnings**.
- `npm run preview` writes the email as each client draws it, using `renderInEmailClients()`. It runs locally, with no test sends and no accounts.

![The email in Apple Mail, light and dark](docs/email-clients.png)

![Dark theme and the page on a phone](docs/themes.png)

![PDF pages](docs/pdf.png)

---

## Use it for your project

**1. Edit `release-kit.config.ts`.** It holds your project's name, headline, links, install command, accent colour, community links and newsletter form.

```ts
const config: ProjectConfig = {
  name: "Lanyard",
  tagline: "Typed background jobs for Node.js",
  headline: "{name} {version} is here!",
  repo: "lanyard-dev/lanyard",
  website: "https://lanyard.dev",
  docsUrl: "https://lanyard.dev/docs",
  upgradeGuideUrl: "https://lanyard.dev/docs/upgrading",
  install: "npm install lanyard@{version}",
  accent: "#ff5a36",
  company: "Lanyard Labs",
  address: "Lanyard Labs, Torstraße 140, 10119 Berlin",
  community: [
    { label: "Discussions", note: "Ask questions, share what you built", href: "https://github.com/lanyard-dev/lanyard/discussions" },
    // … up to 4 tiles
  ],
  newsletter: { action: "https://buttondown.com/api/emails/embed-subscribe/lanyard", field: "email" },
};
```

**2. Write your `CHANGELOG.md`** in [Keep a Changelog](https://keepachangelog.com) format. The summary, codename, highlights and numbers are optional.

```md
## [2.4.0] - 2026-11-27 - Night Shift

> One-paragraph summary: the email preview text, the page's meta description and the hero.

### Highlights
- **Cron schedules** — Run any job on a cron expression with `schedule("0 9 * * 1")`.

### By the numbers
- **3.1×** higher throughput
- **-38%** Redis memory

### Breaking
- `queue.process()` now needs an explicit `concurrency` option. (#412) @mira-k

### Added
- `onDeadLetter` hook to forward failed jobs to Slack or Sentry. (#417) @sana-q
```

Supported change sections are Breaking, Added, Changed, Fixed, Performance, Deprecated, Removed and Security. `(#123)` links to the pull request, and `@handle` links to the author's GitHub profile. Every handle appears in the contributor spotlight automatically.

**3. Build.**

```bash
npm run build                          # latest release, light and dark
npm run build -- --version 2.3.0       # a specific release
npm run build -- --theme dark          # one theme only
npm run build -- --only email,card     # some outputs only
npm run check                          # validate everything (exit 1 on errors)
npm run preview                        # email as Outlook / Gmail / Apple Mail draw it
npm run release                        # check, build and preview in one go
```

**4. Automate it (optional).** `.github/workflows/release-kit.yml` runs on every published GitHub release. It checks and builds the kit, uploads `out/` as an artifact, and attaches the PDF and social cards to the release. To send the email, give `out/light/email.html` and `email.txt` to your email provider. `{{email}}` and `{{unsubscribe_url}}` are merge tags, written in the `{{…}}` syntax that most email providers use.

## Requirements

- Node.js 20.11 or newer
- No browser, API key or network access is needed to build. Fonts load from the `@fontsource` packages, and the PDF and PNGs are drawn locally.

## Project structure

```
release-kit.config.ts      your project: name, headline, links, accent, community, newsletter
CHANGELOG.md               sample changelog (3 releases)
src/
  changelog.ts             Keep a Changelog parser → typed Release (incl. Highlights, By the numbers)
  model.ts                 types
  theme.ts                 defineTheme / extendTheme, light + dark, flavour colours, email font stack
  fonts.ts                 web fonts for Email/Page, font files for PDF/PNG
  links.ts                 PR, profile, compare, release and "PRs by" URLs
  components/              shared across all four outputs
    Brand.tsx              Wordmark, Pill, Sticker, SectionTitle
    Hero.tsx  Install.tsx  Ticker.tsx  Highlights.tsx  Numbers.tsx
    Stats.tsx Changes.tsx  Spotlight.tsx  Community.tsx  Runs.tsx
  outputs/
    ReleaseEmail.tsx       <Email>
    ReleasePage.tsx        <Page>
    ReleaseDocument.tsx    <Document> + paginate()
    ReleaseCard.tsx        <Canvas> 1200×630 and 1080×1080
  build.tsx                npm run build
  check.tsx                npm run check
  preview.tsx              npm run preview
examples/                  pre-built outputs (light and dark)
docs/                      screenshots for this README
```

"Lanyard" is a made-up project used as sample data.

## License

MIT

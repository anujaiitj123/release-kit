/**
 * Release Kit — project config.
 *
 * This is the only file you need to edit to use Release Kit for your own project.
 * Everything else (the email, web page, PDF and social cards) is generated from
 * this file plus your CHANGELOG.md.
 */
import type { ProjectConfig } from "./src/model";

const config: ProjectConfig = {
  name: "Lanyard",
  tagline: "Typed background jobs for Node.js",
  headline: "{name} {version} is here!",
  repo: "lanyard-dev/lanyard",
  website: "https://lanyard.dev",
  docsUrl: "https://lanyard.dev/docs",
  upgradeGuideUrl: "https://lanyard.dev/docs/upgrading",
  install: "npm install lanyard@{version}",
  // Accent colour for buttons, the version "v" and the NEW! stickers.
  accent: "#ff5a36",
  company: "Lanyard Labs",
  address: "Lanyard Labs, Torstraße 140, 10119 Berlin",
  community: [
    { label: "Discussions", note: "Ask questions, share what you built", href: "https://github.com/lanyard-dev/lanyard/discussions" },
    { label: "Discord", note: "Chat with the maintainers", href: "https://lanyard.dev/discord" },
    { label: "Good first issues", note: "Your first PR starts here", href: "https://github.com/lanyard-dev/lanyard/labels/good%20first%20issue" },
    { label: "Star on GitHub", note: "It helps more than you think", href: "https://github.com/lanyard-dev/lanyard" },
  ],
  newsletter: {
    // A Buttondown embed form; any provider that accepts a POSTed email works.
    action: "https://buttondown.com/api/emails/embed-subscribe/lanyard",
    field: "email",
  },
};

export default config;

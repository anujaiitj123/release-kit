/**
 * One theme for all four outputs, in a bold "packaging" style: a cream base,
 * thick ink outlines, a condensed display face and a set of bright "flavour"
 * colours. The accent comes from release-kit.config.ts, and `mode` switches
 * between light (cream) and dark (espresso).
 */
import { defineTheme, extendTheme } from "@hyper-elements/react";
import type { ChangeType } from "./model";

export type Mode = "light" | "dark";

export const FONT_DISPLAY = "Anton, Impact, 'Arial Narrow', 'Helvetica Neue', sans-serif";
/**
 * Email's display stack starts with Impact: classic Outlook reads only the first
 * font of a stack (and has no Anton), so Anton-first would fall back to Times.
 * Windows and macOS have Impact; iOS doesn't, and loads Anton instead.
 */
export const FONT_DISPLAY_EMAIL = "Impact, Anton, 'Arial Narrow Bold', 'Helvetica Neue', sans-serif";
export const FONT_BODY = "'DM Sans', -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
export const FONT_MONO = "'JetBrains Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";

/** A non-breaking space, and a " · " separator built from them: plain spaces at
 * the edge of a text run are dropped when a PDF or PNG is drawn. */
export const NBSP = " ";
export const SEP = "  ·  ";

/** Ink: the outline and text colour on every bright surface, in both modes. */
export const INK = "#1d1409";
export const CREAM = "#fff6e9";

/** Bright fills. They keep ink text in both modes, like printed packaging. */
export const FLAVOURS = {
  sun: "#ffc83a",
  mint: "#4ade9a",
  sky: "#5cb8ff",
  berry: "#c99bff",
  pink: "#ff9ccf",
  tomato: "#ff5a36",
} as const;

/** The order highlight cards, stickers and community tiles take colours in. */
export const FLAVOUR_CYCLE = [FLAVOURS.sun, FLAVOURS.mint, FLAVOURS.sky, FLAVOURS.berry, FLAVOURS.pink];
export const flavour = (i: number) => FLAVOUR_CYCLE[i % FLAVOUR_CYCLE.length];

/** Tokens for anything drawn on a bright fill: ink text whatever the mode. */
export const ON_FLAVOUR = { foreground: INK, muted: "#4a3c2a", code: "#ffffff", border: INK, primary: INK };

const TYPE_COLORS: Record<ChangeType, string> = {
  breaking: FLAVOURS.tomato,
  added: FLAVOURS.mint,
  changed: FLAVOURS.sun,
  fixed: FLAVOURS.sky,
  performance: FLAVOURS.berry,
  security: "#3fd6c6",
  deprecated: "#d8c8b0",
  removed: "#d8c8b0",
};

const light = {
  background: CREAM,
  surface: "#ffffff",
  foreground: INK,
  muted: "#6e6253",
  border: INK,
  hairline: "#eadcc6",
  code: "#f6e7cf",
  terminal: INK,
  terminalText: CREAM,
  terminalMuted: "#a8977f",
  band: INK,
  bandText: CREAM,
  breakingSurface: "#ffe1d8",
  ...TYPE_COLORS,
};

const dark: typeof light = {
  background: "#17120b",
  surface: "#241c12",
  foreground: CREAM,
  muted: "#b3a48d",
  border: CREAM,
  hairline: "#3a2f20",
  code: "#33281a",
  terminal: "#000000",
  terminalText: CREAM,
  terminalMuted: "#8a7a63",
  band: CREAM,
  bandText: INK,
  breakingSurface: "#3b1d14",
  ...TYPE_COLORS,
};

export function palette(mode: Mode) {
  return mode === "dark" ? dark : light;
}

export const TYPE_LABEL: Record<ChangeType, string> = {
  breaking: "Breaking",
  added: "Added",
  changed: "Changed",
  fixed: "Fixed",
  performance: "Performance",
  deprecated: "Deprecated",
  removed: "Removed",
  security: "Security",
};

/** The order change groups are shown in. */
export const TYPE_ORDER: ChangeType[] = ["breaking", "added", "changed", "performance", "fixed", "security", "deprecated", "removed"];

/** Outline width used on cards, pills, stickers and buttons. */
export const STROKE = 2.5;

const base = defineTheme({
  colors: { ...light, primary: FLAVOURS.tomato, primaryForeground: INK },
  fonts: { body: FONT_BODY, heading: FONT_DISPLAY, mono: FONT_MONO, display: FONT_DISPLAY },
  fontSizes: { body: 16 },
  lineHeights: { body: 1.6 },
  radii: { sm: 8, md: 16, lg: 24, pill: 999 },
  elements: {
    Heading: {
      fontFamily: "{fonts.display}",
      fontWeight: 400,
      textTransform: "uppercase",
      lineHeight: 0.95,
      letterSpacing: 0,
      by: {
        level: {
          1: { fontSize: 120, mobile: { fontSize: 60 } },
          2: { fontSize: 56, mobile: { fontSize: 40 } },
          3: { fontSize: 28, mobile: { fontSize: 24 } },
        },
      },
    },
    Button: {
      borderRadius: 999,
      fontWeight: 700,
      fontSize: 15,
      padding: [14, 26],
      border: { width: STROKE, style: "solid", color: "{colors.border}" },
      hover: { backgroundColor: "{colors.foreground}", color: "{colors.background}" },
      variants: {
        ghost: { backgroundColor: "{colors.surface}", color: "{colors.foreground}" },
      },
    },
  },
  formats: {
    email: { fonts: { display: FONT_DISPLAY_EMAIL, heading: FONT_DISPLAY_EMAIL } },
  },
  styles: {
    card: {
      backgroundColor: "{colors.surface}",
      border: { width: STROKE, style: "solid", color: "{colors.border}" },
      borderRadius: 24,
      padding: 28,
      gap: 12,
    },
    eyebrow: {
      fontFamily: FONT_MONO,
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: 2,
      textTransform: "uppercase",
      color: "{colors.muted}",
    },
  },
});

export function createTheme(accent: string, mode: Mode = "light") {
  return extendTheme(base, {
    colors: { ...palette(mode), primary: accent, primaryForeground: INK },
  });
}

export type KitTheme = ReturnType<typeof createTheme>;

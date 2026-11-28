import { Link, Span, token } from "@hyper-elements/react";
import type { Inline } from "../model";
import { FONT_MONO, NBSP } from "../theme";

/**
 * Inline markdown runs (`code`, **bold**, [links](…)) as Hyper Elements inline
 * elements. Used inside every Text and ListItem, in all four formats.
 */
export function Runs({ runs, codeSize = 14 }: { runs: Inline[]; codeSize?: number }) {
  return (
    <>
      {runs.map((run, i) => {
        switch (run.kind) {
          case "code":
            return (
              <Span
                key={i}
                style={{
                  fontFamily: FONT_MONO,
                  fontSize: codeSize,
                  backgroundColor: token("colors.code"),
                  color: token("colors.foreground"),
                }}
              >
                {`${NBSP}${run.value}${NBSP}`}
              </Span>
            );
          case "bold":
            return (
              <Span key={i} style={{ fontWeight: 700 }}>
                {run.value}
              </Span>
            );
          case "link":
            return (
              <Link key={i} href={run.href}>
                {run.value}
              </Link>
            );
          default:
            return run.value;
        }
      })}
    </>
  );
}

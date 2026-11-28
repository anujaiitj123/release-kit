import { Column, Html, Row, Span, Text, token } from "@hyper-elements/react";
import type { Format, KitProps } from "../model";
import { escapeHtml, installCommand } from "../links";
import { FONT_MONO, INK, NBSP, STROKE } from "../theme";

/**
 * A copy-to-clipboard button for the web page. Hyper Elements has no element
 * for script, so it's an Html block: one button, one delegated listener.
 */
function CopyButton({ command, accent }: { command: string; accent: string }) {
  const style = [
    `background:${accent}`,
    `color:${INK}`,
    `border:${STROKE}px solid ${INK}`,
    "border-radius:999px",
    "padding:8px 16px",
    "font:700 12px/1 'JetBrains Mono',monospace",
    "letter-spacing:1px",
    "text-transform:uppercase",
    "cursor:pointer",
    "white-space:nowrap",
  ].join(";");
  const html =
    `<button type="button" class="rk-copy" data-cmd="${escapeHtml(command)}" style="${style}" aria-label="Copy install command">Copy</button>` +
    `<script>document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".rk-copy");if(!b)return;` +
    `navigator.clipboard.writeText(b.dataset.cmd).then(function(){b.textContent="Copied!";setTimeout(function(){b.textContent="Copy"},1600)})});</script>`;
  return <Html html={html} text="" />;
}

/** A terminal-style block with the install command for this exact version. */
export function InstallBlock({ project, release, format, size = 15 }: KitProps & { format: Format; size?: number }) {
  const command = installCommand(project, release);
  const body = (
    <Column style={{ gap: 6 }}>
      <Text style={{ fontFamily: FONT_MONO, fontSize: 11, fontWeight: 700, letterSpacing: 2, color: token("colors.terminalMuted") }}>UPGRADE</Text>
      <Text style={{ fontFamily: FONT_MONO, fontSize: size, color: token("colors.terminalText"), lineHeight: 1.5 }}>
        <Span style={{ color: token("colors.primary") }}>{`$${NBSP}`}</Span>
        {command}
      </Text>
    </Column>
  );
  return (
    <Column
      style={{
        backgroundColor: token("colors.terminal"),
        border: { width: STROKE, style: "solid", color: token("colors.border") },
        borderRadius: 18,
        padding: [16, 20],
      }}
    >
      {format === "page" ? (
        <Row style={{ alignItems: "center", gap: 12 }} stackOnMobile={false}>
          {body}
          <Column style={{ flex: "none" }}>
            <CopyButton command={command} accent={project.accent} />
          </Column>
        </Row>
      ) : (
        body
      )}
    </Column>
  );
}

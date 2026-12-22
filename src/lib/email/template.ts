import { env } from "@/lib/env";

/**
 * One layout for every email, matching the site: paper background, white
 * card, ink button, thin borders. Tables and inline styles because Outlook and
 * Gmail ignore most CSS; the <style> block only adds dark mode and phone
 * padding for clients that support it.
 */

/** Hex versions of the tokens in src/app/globals.css (email has no oklch). */
const C = {
  paper: "#fbfaf9",
  card: "#ffffff",
  ink: "#171614",
  muted: "#65635f",
  border: "#e2e1df",
  sunken: "#f4f3f1",
  button: "#1b1a18",
  buttonText: "#fdfcfb",
} as const;

const FONT =
  "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'IBM Plex Sans Thai','Noto Sans Thai',Thonburi,'PingFang SC','Hiragino Sans',Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

const DARK_CSS = `
  @media (prefers-color-scheme: dark) {
    .e-paper { background: #0f0e0d !important; }
    .e-card { background: #151513 !important; border-color: #2c2b2a !important; }
    .e-ink { color: #efeeed !important; }
    .e-muted { color: #9a9895 !important; }
    .e-sunken { background: #201f1e !important; border-color: #2c2b2a !important; }
    .e-line { border-color: #2c2b2a !important; }
    .e-button { background: #efeeed !important; }
    .e-button a { color: #121110 !important; }
  }
  @media (max-width: 520px) {
    .e-pad { padding: 28px 22px !important; }
    .e-code { font-size: 30px !important; letter-spacing: 6px !important; }
  }`;

/** Escape text for interpolation into HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type EmailBlock =
  | { type: "text"; text: string }
  | { type: "note"; text: string }
  | { type: "code"; code: string }
  | { type: "quote"; label: string; text: string }
  | { type: "list"; items: { title: string; detail: string; url: string }[] }
  | { type: "button"; label: string; url: string };

export interface EmailContent {
  locale: string;
  /** Preview line inboxes show after the subject. */
  preheader: string;
  heading: string;
  blocks: EmailBlock[];
  /** Small print under the card: why this arrived. */
  footer: string;
  footerLink?: { label: string; url: string };
  /** Shown under the app name in the header. */
  universityName: string;
}

function renderBlock(block: EmailBlock): string {
  switch (block.type) {
    case "text":
      return `<tr><td class="e-muted" style="padding-top:10px;color:${C.muted};font-size:15px;line-height:24px;">${escapeHtml(block.text)}</td></tr>`;
    case "note":
      return `<tr><td class="e-muted" style="padding-top:20px;color:${C.muted};font-size:13px;line-height:21px;">${escapeHtml(block.text)}</td></tr>`;
    case "code":
      return `<tr><td style="padding-top:24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="e-sunken e-ink e-code" align="center" style="padding:20px 8px;background:${C.sunken};border:1px solid ${C.border};border-radius:12px;color:${C.ink};font-family:${MONO};font-size:34px;line-height:42px;font-weight:600;letter-spacing:8px;text-indent:8px;">${escapeHtml(block.code)}</td></tr></table></td></tr>`;
    case "quote":
      return `<tr><td style="padding-top:22px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td class="e-sunken" style="padding:16px 18px;background:${C.sunken};border:1px solid ${C.border};border-radius:12px;"><div class="e-muted" style="color:${C.muted};font-size:12px;line-height:18px;font-weight:500;">${escapeHtml(block.label)}</div><div class="e-ink" style="padding-top:4px;color:${C.ink};font-size:15px;line-height:24px;">${escapeHtml(block.text).replace(/\n/g, "<br>")}</div></td></tr></table></td></tr>`;
    case "list":
      return `<tr><td style="padding-top:20px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${block.items
        .map(
          (item) =>
            `<tr><td class="e-line" style="padding:14px 0;border-top:1px solid ${C.border};"><a class="e-ink" href="${escapeHtml(item.url)}" style="color:${C.ink};font-size:15px;line-height:22px;font-weight:600;text-decoration:none;">${escapeHtml(item.title)}</a><div class="e-muted" style="padding-top:2px;color:${C.muted};font-size:13px;line-height:20px;">${escapeHtml(item.detail)}</div></td></tr>`,
        )
        .join("")}</table></td></tr>`;
    case "button":
      return `<tr><td style="padding-top:26px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td class="e-button" bgcolor="${C.button}" style="background:${C.button};border-radius:10px;"><a href="${escapeHtml(block.url)}" style="display:inline-block;padding:12px 20px;color:${C.buttonText};font-size:15px;line-height:20px;font-weight:600;text-decoration:none;">${escapeHtml(block.label)}</a></td></tr></table></td></tr>`;
  }
}

function blockText(block: EmailBlock): string {
  switch (block.type) {
    case "text":
    case "note":
      return block.text;
    case "code":
      return block.code;
    case "quote":
      return `${block.label}: ${block.text}`;
    case "list":
      return block.items.map((i) => `${i.title}\n${i.detail}\n${i.url}`).join("\n\n");
    case "button":
      return `${block.label}: ${block.url}`;
  }
}

/** Build the HTML and plain-text versions from the same content. */
export function renderEmail(content: EmailContent): { html: string; text: string } {
  const { footerLink } = content;

  const html = `<!doctype html>
<html lang="${escapeHtml(content.locale)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${escapeHtml(content.heading)}</title>
<style>${DARK_CSS}
</style>
</head>
<body class="e-paper" style="margin:0;padding:0;background:${C.paper};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(content.preheader)}${"&#8199;&#847; ".repeat(40)}</div>
<table role="presentation" class="e-paper" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.paper}" style="background:${C.paper};font-family:${FONT};">
<tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;text-align:left;">
<tr><td style="padding:0 4px 20px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:12px;"><img src="${escapeHtml(env.appUrl)}/icons/icon-192.png" width="36" height="36" alt="" style="display:block;border:0;border-radius:9px;"></td>
<td><div class="e-ink" style="color:${C.ink};font-size:16px;line-height:20px;font-weight:600;letter-spacing:-0.02em;">${escapeHtml(env.appName)}</div><div class="e-muted" style="color:${C.muted};font-size:12px;line-height:16px;">${escapeHtml(content.universityName)}</div></td>
</tr></table></td></tr>
<tr><td class="e-card e-pad" bgcolor="${C.card}" style="padding:36px;background:${C.card};border:1px solid ${C.border};border-radius:16px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
<tr><td class="e-ink" style="color:${C.ink};font-size:22px;line-height:30px;font-weight:600;letter-spacing:-0.02em;">${escapeHtml(content.heading)}</td></tr>
${content.blocks.map(renderBlock).join("\n")}
</table></td></tr>
<tr><td class="e-muted" style="padding:20px 4px 0;color:${C.muted};font-size:12px;line-height:19px;">${escapeHtml(content.footer)}${
    footerLink
      ? ` <a class="e-muted" href="${escapeHtml(footerLink.url)}" style="color:${C.muted};text-decoration:underline;">${escapeHtml(footerLink.label)}</a>`
      : ""
  }</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  const text = [
    content.heading,
    ...content.blocks.map(blockText),
    `${content.footer}${footerLink ? `\n${footerLink.label}: ${footerLink.url}` : ""}`,
  ].join("\n\n");

  return { html, text };
}

import type { IMailLanguage } from "../interfaces/IMailLanguage.ts";
import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import { MAIL_FONT_STACK } from "../constants/MAIL_FONT_STACK.ts";
import { MAIL_FRAME_TEXTS } from "../constants/MAIL_FRAME_TEXTS.ts";
import { MAIL_HTML_HEAD_STYLE } from "../constants/MAIL_HTML_HEAD_STYLE.ts";
import { escapeHtml } from "./escapeHtml.ts";
import { mailCardHtmlOf } from "./mailCardHtmlOf.ts";

/**
 * The HTML of a mail in the one fixed Fundus design: a card on the canvas
 * colour with the wordmark above and the footer below, laid out with tables
 * and inline styles so that Outlook shows it as well, 560 pixels wide at
 * most and narrower on phones, in the dark colours where the mail program
 * follows dark mode. It loads nothing from outside: no image, no font, no
 * pixel. Every text is escaped (`escapeHtml`).
 *
 * @param message - What the mail says.
 * @param language - The language of the mail, for `lang` and the footer.
 * @returns A complete HTML document.
 */
export function mailHtmlOf(message: IMailMessage, language: IMailLanguage): string {
  const page = `font-family:${MAIL_FONT_STACK};margin:0;padding:0;background-color:#f5f4ef;`;
  return [
    "<!doctype html>",
    `<html lang="${language}" xmlns="http://www.w3.org/1999/xhtml">`,
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="x-apple-disable-message-reformatting">',
    '<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">',
    '<meta name="color-scheme" content="light dark">',
    '<meta name="supported-color-schemes" content="light dark">',
    `<title>${escapeHtml(message.subject)}</title>`,
    `<style>${MAIL_HTML_HEAD_STYLE}</style>`,
    "</head>",
    `<body class="fm-bg" style="${page}">`,
    previewHtmlOf(message.preview),
    frameHtmlOf(mailCardHtmlOf(message, language), MAIL_FRAME_TEXTS[language].footer),
    "</body>",
    "</html>",
  ].join("\n");
}

/** The hidden line a mail program shows next to the subject, padded so it shows no text of the mail after it. */
function previewHtmlOf(preview: string): string {
  const style = "display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;";
  return `<div style="${style}">${escapeHtml(preview)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>`;
}

/** The canvas with the wordmark, the card and the footer, centred. */
function frameHtmlOf(card: string, footer: string): string {
  const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
  const wordmark = "font-size:20px;line-height:24px;font-weight:700;letter-spacing:-0.3px;color:#18181b;";
  const footerStyle = "padding:16px 4px 0;font-size:12px;line-height:18px;color:#85847b;";
  return [
    `<table ${table} class="fm-bg" bgcolor="#f5f4ef" style="background-color:#f5f4ef;">`,
    '<tr><td align="center" class="fm-outer" style="padding:32px 16px;">',
    `<table ${table} style="max-width:560px;">`,
    `<tr><td style="padding:0 4px 16px;"><span class="fm-fg" style="${wordmark}">Fundus</span>` +
      '<span style="font-size:20px;line-height:24px;font-weight:700;color:#fa500f;">.</span></td></tr>',
    `<tr><td>${card}</td></tr>`,
    `<tr><td class="fm-muted" style="${footerStyle}">${escapeHtml(footer)}</td></tr>`,
    "</table>",
    "</td></tr>",
    "</table>",
  ].join("\n");
}

import type { IMailAction } from "../interfaces/IMailAction.ts";
import type { IMailFooter } from "../interfaces/IMailFooter.ts";
import type { IMailItem } from "../interfaces/IMailItem.ts";
import type { IMailLanguage } from "../interfaces/IMailLanguage.ts";
import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import { MAIL_CODE_FONT_STACK } from "../constants/MAIL_CODE_FONT_STACK.ts";
import { MAIL_FRAME_TEXTS } from "../constants/MAIL_FRAME_TEXTS.ts";
import { escapeHtml } from "./escapeHtml.ts";
import { mailNotesOf } from "./mailNotesOf.ts";

/** The attributes of a table used only for layout. */
const LAYOUT_TABLE = 'role="presentation" cellpadding="0" cellspacing="0" border="0"';

/** The style of a paragraph of the mail. */
const PARAGRAPH = "margin:0 0 16px;font-size:16px;line-height:24px;color:#18181b;";

/** The style of a link written out. */
const LINK = "color:#c23700;word-break:break-all;";

/**
 * The card of a mail: the heading, the paragraphs, the code, the list, the
 * button with its link written out and the notes, every text escaped.
 *
 * @param message - What the mail says.
 * @param language - The language of the mail, for the line before a written-out link.
 * @param footer - What stands below the card, which decides about one of the notes (`mailNotesOf`).
 * @returns The HTML of the card, a table cell's content.
 */
export function mailCardHtmlOf(message: IMailMessage, language: IMailLanguage, footer: IMailFooter): string {
  const card = "background-color:#ffffff;border:1px solid #e4e3de;border-radius:8px;padding:32px;";
  const heading = "margin:0 0 16px;font-size:22px;line-height:30px;font-weight:700;color:#18181b;";
  const note = "margin:16px 0 0;font-size:14px;line-height:21px;color:#55555e;";
  return [
    `<table ${LAYOUT_TABLE} width="100%"><tr>`,
    `<td class="fm-card" bgcolor="#ffffff" style="${card}">`,
    `<h1 class="fm-fg" style="${heading}">${escapeHtml(message.heading)}</h1>`,
    ...message.paragraphs.map((text) => `<p class="fm-fg" style="${PARAGRAPH}">${escapeHtml(text)}</p>`),
    ...(message.code === undefined ? [] : [codeHtmlOf(message.code)]),
    ...(message.items === undefined || message.items.length === 0 ? [] : [itemsHtmlOf(message.items)]),
    ...(message.action === undefined ? [] : [actionHtmlOf(message.action, language)]),
    ...mailNotesOf(message, footer).map(
      (text) => `<p class="fm-muted" style="${note}">${escapeHtml(text)}</p>`,
    ),
    "</td>",
    "</tr></table>",
  ].join("\n");
}

/** The code, large, monospaced and spaced out in a box of its own, so it is easy to read and select. */
function codeHtmlOf(code: string): string {
  const style =
    `padding:16px 24px;background-color:#efeee7;border:1px solid #c9c9c4;border-radius:6px;` +
    `font-family:${MAIL_CODE_FONT_STACK};font-size:32px;line-height:40px;font-weight:700;` +
    "letter-spacing:8px;color:#18181b;-webkit-user-select:all;user-select:all;";
  return [
    `<table ${LAYOUT_TABLE} style="margin:8px 0 24px;"><tr>`,
    `<td class="fm-code" bgcolor="#efeee7" style="${style}">${escapeHtml(code)}</td>`,
    "</tr></table>",
  ].join("\n");
}

/** The button, a link in a coloured cell that Outlook shows as well, and the link written out below it. */
function actionHtmlOf(action: IMailAction, language: IMailLanguage): string {
  const url = escapeHtml(action.url);
  const link =
    "display:inline-block;padding:12px 24px;font-size:16px;line-height:24px;font-weight:600;" +
    "color:#fafaf4;text-decoration:none;border-radius:4px;";
  const fallback = "margin:0 0 16px;font-size:13px;line-height:20px;color:#55555e;";
  return [
    `<table ${LAYOUT_TABLE} style="margin:8px 0 24px;"><tr>`,
    `<td class="fm-button" bgcolor="#101013" style="background-color:#101013;border-radius:4px;">`,
    `<a href="${url}" target="_blank" style="${link}">${escapeHtml(action.label)}</a>`,
    "</td>",
    "</tr></table>",
    `<p class="fm-muted" style="${fallback}">${escapeHtml(MAIL_FRAME_TEXTS[language].linkFallback)}<br>`,
    `<a class="fm-link" href="${url}" target="_blank" style="${LINK}">${url}</a></p>`,
  ].join("\n");
}

/** The list, each entry with its link below it. */
function itemsHtmlOf(items: readonly IMailItem[]): string {
  const entry = "margin:0 0 12px;font-size:15px;line-height:22px;color:#18181b;";
  const entries = items.map((item) => {
    const link =
      item.url === undefined
        ? ""
        : `<br><a class="fm-link" href="${escapeHtml(item.url)}" target="_blank" style="${LINK}">${escapeHtml(item.url)}</a>`;
    return `<li class="fm-fg" style="${entry}">${escapeHtml(item.text)}${link}</li>`;
  });
  return [`<ul style="margin:0 0 16px;padding:0 0 0 20px;">`, ...entries, "</ul>"].join("\n");
}

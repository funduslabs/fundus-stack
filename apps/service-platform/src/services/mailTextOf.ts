import type { IMailFooter } from "../interfaces/IMailFooter.ts";
import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import { mailNotesOf } from "./mailNotesOf.ts";

/**
 * The plain text of a mail, complete without HTML: the heading, the
 * paragraphs, the code on a line of its own, the list with each link below
 * its entry, the button as its label with the link, the notes and the
 * footer, separated by empty lines.
 *
 * @param message - What the mail says.
 * @param footer - What stands below the message.
 * @returns The plain text, ending with a line break.
 */
export function mailTextOf(message: IMailMessage, footer: IMailFooter): string {
  const blocks = [
    message.heading,
    ...message.paragraphs,
    ...(message.code === undefined ? [] : [message.code]),
    ...(message.items === undefined || message.items.length === 0 ? [] : [itemsTextOf(message)]),
    ...(message.action === undefined ? [] : [`${message.action.label}: ${message.action.url}`]),
    ...mailNotesOf(message, footer),
    footerTextOf(footer),
  ];
  return `${blocks.join("\n\n")}\n`;
}

/** The footer, below the line that mail programs take for the start of a signature. */
function footerTextOf({ text, controller, privacyNotice }: IMailFooter): string {
  return [
    "-- ",
    text,
    ...(controller === undefined ? [] : [controller]),
    ...(privacyNotice === undefined ? [] : [`${privacyNotice.label}: ${privacyNotice.url}`]),
  ].join("\n");
}

/** The list of a mail, one entry per line and its link indented below it. */
function itemsTextOf(message: IMailMessage): string {
  return (message.items ?? [])
    .map((item) => (item.url === undefined ? `- ${item.text}` : `- ${item.text}\n  ${item.url}`))
    .join("\n");
}

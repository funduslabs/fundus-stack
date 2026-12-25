import type { IMailFooter } from "../interfaces/IMailFooter.ts";
import type { IMailMessage } from "../interfaces/IMailMessage.ts";

/**
 * The small print of a mail: its notes and, only when the footer names who is
 * responsible, where the address came from and what it is used for.
 *
 * @param message - What the mail says.
 * @param footer - What stands below the message.
 * @returns The notes to show.
 */
export function mailNotesOf(message: IMailMessage, footer: IMailFooter): readonly string[] {
  if (message.addressSource === undefined || footer.controller === undefined) return message.notes;
  return [...message.notes, message.addressSource];
}

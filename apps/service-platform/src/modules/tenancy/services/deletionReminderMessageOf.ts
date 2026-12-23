import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";
import type { IMailMessage } from "../../../interfaces/IMailMessage.ts";
import type { IWaitingDeletions } from "../interfaces/IWaitingDeletions.ts";
import { DELETION_REMINDER_MAIL_TEXTS } from "../constants/DELETION_REMINDER_MAIL_TEXTS.ts";
import { consoleLinkOf } from "./consoleLinkOf.ts";

/**
 * What the reminder of deletions says: everything that waits, each with the
 * link to its page of the operators' console, and the button to the page of
 * every pending deletion when there is an operator address.
 *
 * @param waiting - What waits to be deleted, its entries in `language`.
 * @param language - The language of the mail.
 * @returns The message of the reminder.
 */
export function deletionReminderMessageOf(waiting: IWaitingDeletions, language: IMailLanguage): IMailMessage {
  const texts = DELETION_REMINDER_MAIL_TEXTS[language];
  const deletionsLink = consoleLinkOf("/deletions");
  return {
    subject: texts.subject,
    preview: texts.preview,
    heading: texts.heading,
    paragraphs: [texts.intro],
    items: waiting.items.map((item) => item.entry),
    action: deletionsLink === undefined ? undefined : { label: texts.action, url: deletionsLink },
    notes: [],
  };
}

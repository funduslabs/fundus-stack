import type { IMailContent } from "../interfaces/IMailContent.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import { htmlOfText } from "./htmlOfText.ts";
import { senderOf } from "./senderOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * What the queue stores of a mail encrypted: the sender of
 * `platform.mail.from`, the recipient, the subject, the text and its HTML.
 *
 * @param mail - The mail to queue.
 * @param language - The language of the mail.
 * @returns The content to encrypt.
 */
export function mailContentOf(mail: INewMail, language: string): IMailContent {
  return {
    sender: senderOf(usePlatformConfig().mail.from),
    recipient: { address: mail.to },
    subject: mail.subject,
    html: htmlOfText(mail.text, language),
    text: mail.text,
  };
}

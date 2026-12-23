import type { IMailContent } from "../interfaces/IMailContent.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import { mailHtmlOf } from "./mailHtmlOf.ts";
import { mailTextOf } from "./mailTextOf.ts";
import { senderOf } from "./senderOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The finished mail: the sender of `platform.mail.from`, the recipient, the
 * subject, and what the mail says rendered as HTML (`mailHtmlOf`) and as
 * plain text (`mailTextOf`) in its language. The queue stores it encrypted
 * until the mail service takes it.
 *
 * @param mail - The mail.
 * @returns The content to encrypt.
 */
export function mailContentOf(mail: INewMail): IMailContent {
  return {
    sender: senderOf(usePlatformConfig().mail.from),
    recipient: { address: mail.to },
    subject: mail.message.subject,
    html: mailHtmlOf(mail.message, mail.language),
    text: mailTextOf(mail.message, mail.language),
  };
}

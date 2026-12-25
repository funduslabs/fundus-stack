import type { IMailContent } from "../interfaces/IMailContent.ts";
import type { INewMail } from "../interfaces/INewMail.ts";
import type { IPrivacyNotice } from "../interfaces/IPrivacyNotice.ts";
import { mailFooterOf } from "./mailFooterOf.ts";
import { mailHtmlOf } from "./mailHtmlOf.ts";
import { mailTextOf } from "./mailTextOf.ts";
import { senderOf } from "./senderOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * The finished mail: the sender of `platform.mail.from`, the recipient, the
 * subject, and what the mail says rendered as HTML (`mailHtmlOf`) and as
 * plain text (`mailTextOf`) in its language. The queue stores it encrypted
 * until the mail service takes it. The footer (`mailFooterOf`) links the
 * privacy notice, if the mail has one to link.
 *
 * @param mail - The mail.
 * @param notice - The privacy notice of its tenant (`privacyNoticeOf`), if any.
 * @returns The content to encrypt.
 */
export function mailContentOf(mail: INewMail, notice: IPrivacyNotice | undefined): IMailContent {
  const footer = mailFooterOf(mail.language, notice);
  return {
    sender: senderOf(usePlatformConfig().mail.from),
    recipient: { address: mail.to },
    subject: mail.message.subject,
    html: mailHtmlOf(mail.message, mail.language, footer),
    text: mailTextOf(mail.message, footer),
  };
}

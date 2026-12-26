import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import type { IMail } from "@fundusstack/server-sdk/mail";
import type { IMailMessage } from "../interfaces/IMailMessage.ts";
import { OPERATOR_MAIL_PARTITION } from "../constants/OPERATOR_MAIL_PARTITION.ts";
import { TEST_MAIL_TEXTS } from "../constants/TEST_MAIL_TEXTS.ts";
import { mailFooterOf } from "./mailFooterOf.ts";
import { mailHtmlOf } from "./mailHtmlOf.ts";
import { mailTextOf } from "./mailTextOf.ts";
import { privacyNoticeOf } from "./privacyNoticeOf.ts";
import { senderOf } from "./senderOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** How long the mail service may take to deliver the test mail. */
const TEST_MAIL_LIFETIME_MS = 600_000;

/**
 * The test mail of the server command `send-test-mail`: of the kind `test`,
 * which version 1 of the contract lets a mail service deliver like any
 * other kind, from `platform.mail.from`, in the language of
 * `platform.mail.operatorLanguage`, expiring after 10 minutes like a
 * sign-in code. It holds no credential.
 *
 * @param to - The address to send it to.
 * @returns The finished mail for the mail service.
 */
export function testMailOf(to: string): IMail {
  const { mail } = usePlatformConfig();
  const language = mail.operatorLanguage;
  const texts = TEST_MAIL_TEXTS[language];
  const message: IMailMessage = {
    subject: texts.subject,
    preview: texts.preview,
    heading: texts.heading,
    paragraphs: [texts.intro],
    notes: [texts.note],
  };
  const footer = mailFooterOf(language, privacyNoticeOf(OPERATOR_MAIL_PARTITION));
  return {
    id: createUuidV7(),
    kind: "test",
    sender: senderOf(mail.from),
    recipient: { address: to },
    subject: message.subject,
    html: mailHtmlOf(message, language, footer),
    text: mailTextOf(message, footer),
    language,
    expiresAt: new Date(Date.now() + TEST_MAIL_LIFETIME_MS).toISOString(),
  };
}

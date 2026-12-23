import type { ISendMailArgs } from "../interfaces/ISendMailArgs.ts";
import { useMailTransport } from "../clients/useMailTransport.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Sends one mail from `platform.mail.from` over SMTP, as HTML with its plain
 * text, the same content a mail service gets.
 *
 * @param input - The recipient, the subject, the HTML and the text of the mail.
 */
export async function sendMail(input: ISendMailArgs): Promise<void> {
  await useMailTransport().sendMail({
    from: usePlatformConfig().mail.from,
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
  });
}

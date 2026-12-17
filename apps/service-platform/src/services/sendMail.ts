import type { MailContext } from "../interfaces/MailContext.ts";
import type { MailInput } from "../interfaces/MailInput.ts";

/**
 * Sends one plain-text mail from `platform.mail.from`.
 */
export async function sendMail(context: MailContext, input: MailInput): Promise<void> {
  await context.mailer.sendMail({
    from: context.config.mail.from,
    to: input.to,
    subject: input.subject,
    text: input.text,
  });
}

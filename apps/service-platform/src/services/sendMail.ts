import type { ISendMailArgs } from "../interfaces/ISendMailArgs.ts";
import { useMailTransport } from "../clients/useMailTransport.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/**
 * Sends one plain-text mail from `platform.mail.from`.
 */
export async function sendMail(input: ISendMailArgs): Promise<void> {
  await useMailTransport().sendMail({
    from: usePlatformConfig().mail.from,
    to: input.to,
    subject: input.subject,
    text: input.text,
  });
}

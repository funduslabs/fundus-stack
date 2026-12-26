import type { IMail } from "@fundusstack/server-sdk/mail";

/**
 * The JSON:API document of `POST /mails` for a mail, as the platform posts it.
 *
 * @param mail - The mail.
 * @returns The document as text.
 */
export function documentOf(mail: IMail): string {
  const { id, ...attributes } = mail;
  return JSON.stringify({ data: { type: "mails", id, attributes } });
}

import type { MailMessage } from "../interfaces/MailMessage.ts";
import { waitUntil } from "./waitUntil.ts";
import type { MailSearchInput } from "../interfaces/MailSearchInput.ts";
import { readMail } from "./readMail.ts";
import { searchMails } from "./searchMails.ts";

/** Default wait for a mail, in milliseconds. */
const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Waits until Mailpit has a mail to the address with the subject and
 * returns the newest such mail.
 */
export async function waitForMail(input: MailSearchInput): Promise<MailMessage> {
  const summary = await waitUntil(
    async () =>
      (await searchMails(input.mailpit, input.to)).find((message) => message.Subject === input.subject),
    {
      timeoutMs: input.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      description: `a mail to ${input.to} with the subject "${input.subject}"`,
    },
  );
  return readMail(input.mailpit, summary.ID);
}

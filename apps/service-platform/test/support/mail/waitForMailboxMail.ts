import { type IMailMessage } from "@fundusstack/testing-sdk/environment";
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import type { WebhookReceiver } from "../interfaces/WebhookReceiver.ts";
import { mailboxOf } from "./mailboxOf.ts";

/** How long a mail is waited for by default, in milliseconds. */
const DEFAULT_TIMEOUT_MS = 10_000;

/**
 * Waits until a stand-in mail service took a mail to the address with one
 * of the subjects and returns the newest such mail.
 *
 * @param input - The webhook receiver, the address, the subjects and how long to wait in milliseconds.
 * @returns The mail.
 */
export async function waitForMailboxMail(input: {
  readonly receiver: WebhookReceiver;
  readonly to: string;
  readonly subjects: readonly string[];
  readonly timeoutMs?: number;
}): Promise<IMailMessage> {
  return waitUntil(
    () => mailboxOf(input.receiver, input.to).find((mail) => input.subjects.includes(mail.subject)),
    {
      timeoutMs: input.timeoutMs ?? DEFAULT_TIMEOUT_MS,
      description: `a mail to ${input.to} with the subject "${input.subjects.join('" or "')}"`,
    },
  );
}

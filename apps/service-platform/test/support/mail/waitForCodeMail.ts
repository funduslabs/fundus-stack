import type { IMailMessage } from "@fundusstack/testing-sdk/environment";
import type { WebhookReceiver } from "../interfaces/WebhookReceiver.ts";
import { waitForMailboxMail } from "./waitForMailboxMail.ts";

/** Subjects of the mail with a sign-in code, in every language. */
const CODE_SUBJECTS: readonly string[] = ["Your sign-in code", "Ihr Anmeldecode"];

/**
 * Waits for the newest mail with a sign-in code to the address, in whichever
 * language it is written, at the stand-in mail services.
 *
 * @param receiver - The webhook receiver that the stand-in mail services are part of.
 * @param to - The address.
 * @returns The mail.
 */
export async function waitForCodeMail(receiver: WebhookReceiver, to: string): Promise<IMailMessage> {
  return waitForMailboxMail({ receiver, to, subjects: CODE_SUBJECTS });
}

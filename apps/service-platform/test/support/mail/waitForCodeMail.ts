import {
  type IMailMessage,
  type IMailpitEndpoint,
  readMail,
  searchMails,
  waitUntil,
} from "@fundusstack/testing";

/** Subjects of the mail with a sign-in code, in every language. */
const CODE_SUBJECTS: readonly string[] = ["Your sign-in code", "Ihr Anmeldecode"];

/**
 * Waits for the newest mail with a sign-in code to the address, in whichever
 * language it is written.
 *
 * @param mailpit - The Mailpit of the run.
 * @param to - The address.
 * @returns The mail.
 */
export async function waitForCodeMail(mailpit: IMailpitEndpoint, to: string): Promise<IMailMessage> {
  const summary = await waitUntil(
    async () => (await searchMails(mailpit, to)).find((found) => CODE_SUBJECTS.includes(found.Subject)),
    { timeoutMs: 10_000, description: `a mail with a sign-in code to ${to}` },
  );
  return readMail(mailpit, summary.ID);
}

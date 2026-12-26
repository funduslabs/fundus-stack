import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { z } from "zod";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { sendTestMail } from "../services/sendTestMail.ts";

/** How the command is called. */
const USAGE = "Usage: send-test-mail <email>";

/**
 * The command `send-test-mail <email>`: sends a test mail to the address
 * straight to the mail service of `platform.mail.service`, past the queue,
 * and prints whether the mail service accepted it (`sendTestMail`). Fails
 * with the reason: a wrong address of the mail service, a wrong secret, a
 * mail service that cannot accept mails now, or a test mail it refused. It
 * changes nothing in the database and emits no event.
 *
 * @param _context - The work context, unused.
 * @param args - The arguments of the command line: the address.
 * @returns The message to print, or the error with the reason.
 */
export default async function sendTestMailCommand(
  _context: IWorkContext,
  args: readonly string[],
): Promise<IResult<string, IRequestError>> {
  const [address, ...rest] = args;
  const email = z.email().safeParse(address);
  if (!email.success || rest.length > 0) return err({ code: "invalid_request", detail: USAGE });
  return sendTestMail(email.data);
}

import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IQueueWelcomeMailArgs } from "../interfaces/IQueueWelcomeMailArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * In the transaction that creates a user: queues its welcome mail. There is
 * no password; the user signs in with a code mailed to the address. The
 * mail goes with the user and expires after `durations.mailExpiry`.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The mails of the change, the new user, and the organization's name and host.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function queueWelcomeMail(
  transaction: ITenantTransaction,
  input: IQueueWelcomeMailArgs,
): Promise<IResult<void, IRequestError>> {
  return input.mails.add(transaction, {
    kind: "welcome",
    to: input.user.email,
    userId: input.user.id,
    subject: `Welcome to ${input.organizationName}`,
    text: [
      `An account was created for you in ${input.organizationName} on Fundus.`,
      "",
      `Sign in with this address; you get a code by mail: https://${input.host}/sign-in`,
    ].join("\n"),
    expiresAt: new Date(Date.now() + usePlatformConfig().durations.mailExpiry),
  });
}

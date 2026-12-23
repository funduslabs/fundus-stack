import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IQueueSignInCodeMailArgs } from "../interfaces/IQueueSignInCodeMailArgs.ts";
import { signInCodeMailOf } from "./signInCodeMailOf.ts";

/**
 * In the transaction of the sign-in: queues the mail with the code when the
 * address can sign in, and otherwise does the same work without storing a
 * mail, so the answer takes as long whether or not the address can sign in.
 *
 * @param transaction - The transaction of the sign-in.
 * @param input - The mails of the change and what the mail says.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function queueSignInCodeMail(
  transaction: ITenantTransaction,
  input: IQueueSignInCodeMailArgs,
): Promise<IResult<void, IRequestError>> {
  const mail = signInCodeMailOf(input);
  return input.subjectId === null
    ? input.mails.addNothing(transaction, mail)
    : input.mails.add(transaction, mail);
}

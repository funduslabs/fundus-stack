import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IQueueSignInCodeMailArgs } from "../interfaces/IQueueSignInCodeMailArgs.ts";
import { signInCodeMailOf } from "./signInCodeMailOf.ts";
import { signInMailLanguageOf } from "./signInMailLanguageOf.ts";

/**
 * In the transaction of the sign-in: queues the mail with the code, in the
 * language of the one signing in (`signInMailLanguageOf`), when it is to go
 * out (`countSignInCode`), and otherwise does the same work without storing a
 * mail, so the answer takes as long whether or not the address can sign in.
 *
 * @param transaction - The transaction of the sign-in.
 * @param input - The mails and realm of the change and what the mail says.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function queueSignInCodeMail(
  transaction: ITenantTransaction,
  input: IQueueSignInCodeMailArgs,
): Promise<IResult<void, IRequestError>> {
  const language = await signInMailLanguageOf({ transaction, realm: input.realm, email: input.to });
  const mail = signInCodeMailOf({ ...input, language });
  return input.isMailed ? input.mails.add(transaction, mail) : input.mails.addNothing(transaction, mail);
}

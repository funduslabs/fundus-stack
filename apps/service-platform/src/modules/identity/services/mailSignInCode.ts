import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMailSignInCodeArgs } from "../interfaces/IMailSignInCodeArgs.ts";
import { countSignInCode } from "./countSignInCode.ts";
import { queueSignInCodeMail } from "./queueSignInCodeMail.ts";

/**
 * In the transaction of the sign-in: mails its code when it is new
 * (`claimSignInCode`), the address can sign in and the limit of the
 * installation allows it (`countSignInCode`).
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the sign-in.
 * @param input - The code, whose it is and what the mail says.
 * @returns Nothing, or why the mail could not be encrypted.
 */
export async function mailSignInCode(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IMailSignInCodeArgs,
): Promise<IResult<void, IRequestError>> {
  const isMailed = await countSignInCode(context, input);
  return queueSignInCodeMail(transaction, { ...input, to: input.email, isMailed });
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import type { ISignInRequest } from "../interfaces/ISignInRequest.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { signInRealmOfHost } from "./signInRealmOfHost.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Reads the state of a sign-in for the browser that started it, so the
 * login screen can resume after a reload.
 *
 * @param context - The context of the request.
 * @param input - The sign-in and the secret of the interaction cookie.
 * @returns The sign-in, or `404`.
 */
export async function readSignIn(
  context: IRequestContext,
  input: ISignInRequest,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => loadSignIn(transaction, input),
  });
  return signIn.isOk ? ok({ signIn: signIn.value, realm: realm.value }) : signIn;
}

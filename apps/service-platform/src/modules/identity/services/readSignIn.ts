import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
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
  context: RequestContext,
  input: SignInRequestInput,
): Promise<IResult<SignInOutcome, IRequestError>> {
  const realm = signInRealmOfHost(context);
  if (!realm.isOk) return realm;
  const signIn = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => loadSignIn(transaction, input),
  });
  return signIn.isOk ? ok({ signIn: signIn.value, realm: realm.value }) : signIn;
}

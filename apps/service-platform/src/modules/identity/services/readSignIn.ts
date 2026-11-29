import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import type { SignInRequestInput } from "../interfaces/SignInRequestInput.ts";
import { loadSignIn } from "./loadSignIn.ts";
import { signInRealmOfId } from "./signInRealmOfId.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Reads the state of a sign-in for the browser that started it, so the
 * login screen can resume after a reload.
 */
export async function readSignIn(context: RequestContext, input: SignInRequestInput): Promise<SignInOutcome> {
  const realm = signInRealmOfId(context, input.signInId);
  const signIn = await withRealmTransaction(context, {
    realm,
    work: (transaction) => loadSignIn(transaction, input),
  });
  return { signIn, realm };
}

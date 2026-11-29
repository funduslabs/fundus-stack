import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CompleteSignInInput } from "../interfaces/CompleteSignInInput.ts";
import type { SignInOutcome } from "../interfaces/SignInOutcome.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { createSession } from "./createSession.ts";

/**
 * Ends a sign-in whose factors are proven: creates the session and marks
 * the sign-in `completed` with a link to it.
 */
export async function completeSignIn(
  context: RequestContext,
  input: CompleteSignInInput,
): Promise<SignInOutcome> {
  const subjectId = input.signIn.subjectId;
  if (subjectId === null) throw new Error(`Sign-in ${input.signIn.id} has no subject to sign in.`);
  const issuedSession = await createSession(context, {
    transaction: input.transaction,
    realm: input.realm,
    subjectId,
    email: input.signIn.email,
    mfa: input.mfa,
  });
  const signIn = await updateSignIn(input.transaction, {
    signInId: input.signIn.id,
    changes: {
      status: "completed",
      sessionId: issuedSession.session.id,
      codeHash: null,
      resendAvailableAt: null,
      pendingFactorId: null,
    },
  });
  return { signIn, realm: input.realm, issuedSession };
}

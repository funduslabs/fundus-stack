import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { internalError } from "../../../services/internalError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ICompleteSignInArgs } from "../interfaces/ICompleteSignInArgs.ts";
import type { ISignInOutcome } from "../interfaces/ISignInOutcome.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { createSession } from "./createSession.ts";
import { findUserById } from "../../../repositories/findUserById.ts";

/**
 * Ends a sign-in whose factors are proven: creates the session and marks
 * the sign-in `completed` with a link to it. The session of a break-glass
 * user is marked as such (`isBreakGlass`).
 *
 * @param context - The context of the request.
 * @param input - The transaction, the realm, the sign-in and whether MFA was proven.
 * @returns The outcome with the session, or why it failed.
 */
export async function completeSignIn(
  context: IRequestContext,
  input: ICompleteSignInArgs,
): Promise<IResult<ISignInOutcome, IRequestError>> {
  const { subjectId, email } = input.signIn;
  if (subjectId === null || email === null)
    return err(internalError(`Sign-in ${input.signIn.id} has no subject to sign in.`));
  const user =
    input.realm.kind === "user" ? await findUserById(input.transaction, { userId: subjectId }) : undefined;
  const issuedSession = await createSession(context, {
    transaction: input.transaction,
    realm: input.realm,
    subjectId,
    email,
    hasMfa: input.hasMfa,
    isBreakGlass: user?.isBreakGlass === true,
  });
  if (!issuedSession.isOk) return issuedSession;
  const signIn = await updateSignIn(input.transaction, {
    signInId: input.signIn.id,
    changes: {
      status: "completed",
      sessionId: issuedSession.value.session.id,
      codeHash: null,
      resendAvailableAt: null,
      pendingFactorId: null,
    },
  });
  if (!signIn.isOk) return signIn;
  return ok({ signIn: signIn.value, realm: input.realm, issuedSession: issuedSession.value });
}

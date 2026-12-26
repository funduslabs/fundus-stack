import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRecordSignInFailureArgs } from "../interfaces/IRecordSignInFailureArgs.ts";
import type { IVerificationResult } from "../interfaces/IVerificationResult.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { actorOf } from "./actorOf.ts";
import { eventTypeOf } from "./eventTypeOf.ts";

/**
 * Uses up one attempt of a sign-in after a wrong code, ends it as `failed`
 * when none is left, and emits `platform.sign_in.failed`.
 *
 * @param _context - The request context, unused.
 * @param input - The transaction, the realm, the sign-in and the pointer of the wrong code.
 * @returns The `wrong_code` result with the pointer, or the error of updating the sign-in.
 */
export async function recordSignInFailure(
  _context: IRequestContext,
  input: IRecordSignInFailureArgs,
): Promise<IResult<IVerificationResult, IRequestError>> {
  const attemptsRemaining = Math.max(0, input.signIn.attemptsRemaining - 1);
  const updated = await updateSignIn(input.transaction, {
    signInId: input.signIn.id,
    changes: {
      attemptsRemaining,
      ...(attemptsRemaining === 0 ? { status: "failed", resendAvailableAt: null } : {}),
    },
  });
  if (!updated.isOk) return updated;
  await emitEvent(input.transaction, {
    type: eventTypeOf(input.realm, "sign_in.failed"),
    actor: actorOf(input.signIn.subjectId),
    data: { signInId: input.signIn.id, attemptsRemaining },
  });
  return ok({ kind: "wrong_code", pointer: input.pointer });
}

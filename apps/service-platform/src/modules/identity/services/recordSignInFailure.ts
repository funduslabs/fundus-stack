import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInFailureInput } from "../interfaces/SignInFailureInput.ts";
import type { VerificationResult } from "../interfaces/VerificationResult.ts";
import { updateSignIn } from "../repositories/updateSignIn.ts";
import { actorOf } from "./actorOf.ts";
import { eventTypeOf } from "./eventTypeOf.ts";

/**
 * Uses up one attempt of a sign-in after a wrong code, ends it as `failed`
 * when none is left, and emits `platform.sign_in.failed`.
 */
export async function recordSignInFailure(
  _context: RequestContext,
  input: SignInFailureInput,
): Promise<VerificationResult> {
  const attemptsRemaining = Math.max(0, input.signIn.attemptsRemaining - 1);
  await updateSignIn(input.transaction, {
    signInId: input.signIn.id,
    changes: {
      attemptsRemaining,
      ...(attemptsRemaining === 0 ? { status: "failed", resendAvailableAt: null } : {}),
    },
  });
  await emitEvent(input.transaction, {
    type: eventTypeOf(input.realm, "sign_in.failed"),
    actor: actorOf(input.signIn.subjectId),
    data: { signInId: input.signIn.id, attemptsRemaining },
  });
  return { kind: "wrong_code", pointer: input.pointer };
}

import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRecordReauthenticationFailureArgs } from "../interfaces/IRecordReauthenticationFailureArgs.ts";
import type { IReauthenticationOutcome } from "../interfaces/IReauthenticationOutcome.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Counts a wrong code at `reauthenticate` and emits
 * `platform.session.reauthentication_failed`; after
 * `sessions.maxReauthenticationFailures` the session is revoked
 * (`platform.session.revoked`).
 *
 * @param input - The transaction, the realm, the session and the pointer of the wrong code.
 * @returns The `wrong_code` outcome with the pointer, or the error of updating the session.
 */
export async function recordReauthenticationFailure(
  input: IRecordReauthenticationFailureArgs,
): Promise<IResult<IReauthenticationOutcome, IRequestError>> {
  const { transaction, realm, session } = input;
  const failures = session.reauthenticationFailures + 1;
  const shouldRevoke = failures >= usePlatformConfig().sessions.maxReauthenticationFailures;
  const updated = await updateSession(transaction, {
    sessionId: session.id,
    changes: { reauthenticationFailures: failures, ...(shouldRevoke ? { revokedAt: new Date() } : {}) },
  });
  if (!updated.isOk) return updated;
  const actor = { type: "user" as const, id: session.subjectId };
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "session.reauthentication_failed"),
    actor,
    data: { sessionId: session.id, failures },
  });
  if (shouldRevoke) {
    await emitEvent(transaction, {
      type: eventTypeOf(realm, "session.revoked"),
      actor,
      data: { sessionId: session.id, reason: "reauthentication_failed" },
    });
  }
  return ok({ kind: "wrong_code", pointer: input.pointer });
}

import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ReauthenticationFailureInput } from "../interfaces/ReauthenticationFailureInput.ts";
import type { ReauthenticationOutcome } from "../interfaces/ReauthenticationOutcome.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Counts a wrong code at `reauthenticate` and emits
 * `platform.session.reauthentication_failed`; after
 * `sessions.maxReauthenticationFailures` the session is revoked
 * (`platform.session.revoked`).
 */
export async function recordReauthenticationFailure(
  context: RequestContext,
  input: ReauthenticationFailureInput,
): Promise<IResult<ReauthenticationOutcome, RequestError>> {
  const { transaction, realm, session } = input;
  const failures = session.reauthenticationFailures + 1;
  const revoke = failures >= usePlatformConfig().sessions.maxReauthenticationFailures;
  const updated = await updateSession(transaction, {
    sessionId: session.id,
    changes: { reauthenticationFailures: failures, ...(revoke ? { revokedAt: new Date() } : {}) },
  });
  if (!updated.isOk) return updated;
  const actor = { type: "user" as const, id: session.subjectId };
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "session.reauthentication_failed"),
    actor,
    data: { sessionId: session.id, failures },
  });
  if (revoke) {
    await emitEvent(transaction, {
      type: eventTypeOf(realm, "session.revoked"),
      actor,
      data: { sessionId: session.id, reason: "reauthentication_failed" },
    });
  }
  return ok({ kind: "wrong_code", pointer: input.pointer });
}

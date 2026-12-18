import { err, type IResult, ok } from "@fundusstack/core";
import type { KeyRing } from "@fundusstack/secrets";
import type { RequestError } from "@fundusstack/server";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { MfaCodeInput } from "../interfaces/MfaCodeInput.ts";
import type { RealmTransactionStep } from "../interfaces/RealmTransactionStep.ts";
import type { ReauthenticationOutcome } from "../interfaces/ReauthenticationOutcome.ts";
import type { Session } from "../interfaces/Session.ts";
import { listActiveMfaFactors } from "../repositories/listActiveMfaFactors.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { checkMfaCode } from "./checkMfaCode.ts";
import { codePointerOf } from "./codePointerOf.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { mfaKeyRingOf } from "./mfaKeyRingOf.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { recordReauthenticationFailure } from "./recordReauthenticationFailure.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";
import { wrongCodeError } from "./wrongCodeError.ts";

/**
 * Confirms the session of the request with a code of one of the caller's
 * active authenticator apps or a recovery code: `authenticatedAt` becomes
 * now and `platform.session.reauthenticated` is emitted. Without an active app it
 * is `409` `no_active_factor`; a wrong code is `422`.
 *
 * @param context - The context of the request.
 * @param input - The code or the recovery code.
 * @returns The confirmed session, or why it was not confirmed.
 */
export async function reauthenticateCurrentSession(
  context: RequestContext,
  input: MfaCodeInput,
): Promise<IResult<Session, RequestError>> {
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  const ring = await mfaKeyRingOf(context, realm.value);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const outcome = await runRealmTransaction(context, {
    realm: realm.value,
    work: (transaction) => confirmInTransaction(context, { transaction, realm: realm.value, keyRing }, input),
  });
  if (!outcome.isOk) return outcome;
  if (outcome.value.kind === "wrong_code") return err(wrongCodeError(outcome.value.pointer));
  return ok(outcome.value.session);
}

/** Checks the code against the caller's active apps and confirms the session. */
async function confirmInTransaction(
  context: RequestContext,
  step: RealmTransactionStep & { readonly keyRing: KeyRing },
  input: MfaCodeInput,
): Promise<IResult<ReauthenticationOutcome, RequestError>> {
  const { transaction, realm } = step;
  const session = await loadCurrentSession(context, transaction);
  if (!session.isOk) return session;
  const { id, subjectId } = session.value;
  const factors = await listActiveMfaFactors(transaction, { subjectId });
  if (factors.length === 0) {
    return err({
      code: "no_active_factor",
      detail: "There is no active authenticator app; sign in again instead.",
    });
  }
  const accepted = await checkMfaCode(context, { ...step, ...input, subjectId });
  if (!accepted.isOk) return accepted;
  if (!accepted.value) {
    return recordReauthenticationFailure(context, {
      ...step,
      session: session.value,
      pointer: codePointerOf(input),
    });
  }
  const confirmed = await updateSession(transaction, {
    sessionId: id,
    changes: { authenticatedAt: new Date(), mfa: true, reauthenticationFailures: 0 },
  });
  if (!confirmed.isOk) return confirmed;
  await emitEvent(transaction, {
    type: eventTypeOf(realm, "session.reauthenticated"),
    actor: { type: "user", id: subjectId },
    data: { sessionId: id },
  });
  return ok({ kind: "confirmed", session: confirmed.value });
}

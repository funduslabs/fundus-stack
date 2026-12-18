import { FundusError } from "@fundusstack/core";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { MfaCodeInput } from "../interfaces/MfaCodeInput.ts";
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
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";
import { wrongCodeError } from "./wrongCodeError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Confirms the session of the request with a code of one of the caller's
 * active authenticator apps or a recovery code: `authenticatedAt` becomes
 * now and `platform.session.reauthenticated` is emitted. Without an active app it
 * is `409` `no_active_factor`; a wrong code is `422`.
 */
export async function reauthenticateCurrentSession(
  context: RequestContext,
  input: MfaCodeInput,
): Promise<Session> {
  const realm = orThrowHttpError(realmOfPrincipal(context));
  const keyRing = await mfaKeyRingOf(context, realm);
  const outcome = await withRealmTransaction(context, {
    realm,
    work: async (transaction): Promise<ReauthenticationOutcome> => {
      const session = await loadCurrentSession(context, transaction);
      const step = { transaction, realm, keyRing };
      const factors = await listActiveMfaFactors(transaction, { subjectId: session.subjectId });
      if (factors.length === 0) return { kind: "no_active_factor" };
      if (!(await checkMfaCode(context, { ...step, ...input, subjectId: session.subjectId }))) {
        return recordReauthenticationFailure(context, { ...step, session, pointer: codePointerOf(input) });
      }
      const confirmed = await updateSession(transaction, {
        sessionId: session.id,
        changes: { authenticatedAt: new Date(), mfa: true, reauthenticationFailures: 0 },
      });
      await emitEvent(transaction, {
        type: eventTypeOf(realm, "session.reauthenticated"),
        actor: { type: "user", id: session.subjectId },
        data: { sessionId: session.id },
      });
      return { kind: "confirmed", session: confirmed };
    },
  });
  if (outcome.kind === "no_active_factor") {
    throw new FundusError(
      "no_active_factor",
      "There is no active authenticator app; sign in again instead.",
      {
        status: 409,
      },
    );
  }
  if (outcome.kind === "wrong_code") throw wrongCodeError(outcome.pointer);
  return outcome.session;
}

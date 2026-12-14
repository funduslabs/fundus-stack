import { emitEvent } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { SignInRealm } from "../interfaces/SignInRealm.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "./realmOfPrincipal.ts";
import { withRealmTransaction } from "./withRealmTransaction.ts";

/**
 * Signs out: revokes the session of the request and emits
 * `platform.session.revoked` (`platform.operator_session.revoked`). Returns the realm, whose
 * cookie the handler clears.
 */
export async function endCurrentSession(context: RequestContext): Promise<SignInRealm> {
  const realm = realmOfPrincipal(context);
  await withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const session = await loadCurrentSession(context, transaction);
      await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: new Date() } });
      await emitEvent(transaction, {
        type: eventTypeOf(realm, "session.revoked"),
        actor: { type: "user", id: session.subjectId },
        data: { sessionId: session.id, reason: "signed_out" },
      });
    },
  });
  return realm;
}

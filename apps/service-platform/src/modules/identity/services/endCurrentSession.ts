import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { SignInRealm } from "../../../interfaces/SignInRealm.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import type { IfMatchCondition } from "../../../interfaces/IfMatchCondition.ts";
import { toSessionResource } from "./toSessionResource.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
/**
 * Signs out: revokes the session of the request and emits
 * `platform.session.revoked` (`platform.operator_session.revoked`). Returns the realm, whose
 * cookie the handler clears. `If-Match` is not required; when sent, a
 * mismatch is `412` (policy 08 § 8.10 (4)).
 */
export async function endCurrentSession(
  context: RequestContext,
  input: IfMatchCondition,
): Promise<SignInRealm> {
  const realm = orThrowHttpError(realmOfPrincipal(context));
  await withRealmTransaction(context, {
    realm,
    work: async (transaction) => {
      const session = await loadCurrentSession(context, transaction);
      if (input.ifMatch !== undefined) {
        assertIfMatch({
          ifMatch: input.ifMatch,
          currentEtag: computeEtag(toSessionResource(context, session)),
        });
      }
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

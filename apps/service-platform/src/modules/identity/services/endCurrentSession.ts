import { type IResult, ok } from "@fundusstack/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import { forgetKnownBrowser } from "../repositories/forgetKnownBrowser.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventTypeOf } from "./eventTypeOf.ts";
import { loadCurrentSession } from "./loadCurrentSession.ts";
import { toSessionResource } from "./toSessionResource.ts";
import { realmOfPrincipal } from "../../../services/realmOfPrincipal.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Signs out: revokes the session of the request, forgets the browser that
 * signed in (`isKnownBrowser`) and emits
 * `platform.session.revoked` (`platform.operator_session.revoked`). Returns the realm, whose
 * cookie the handler clears. `If-Match` is not required; when sent, a
 * mismatch is `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The `If-Match` condition.
 * @returns The realm, or why the session was not ended.
 */
export async function endCurrentSession(
  context: IRequestContext,
  input: IIfMatchCondition,
): Promise<IResult<ISignInRealm, IRequestError>> {
  const realm = realmOfPrincipal(context);
  if (!realm.isOk) return realm;
  const ended = await runRealmTransaction(context, {
    realm: realm.value,
    work: async (transaction) => {
      const session = await loadCurrentSession(context, transaction);
      if (!session.isOk) return session;
      const { id, subjectId } = session.value;
      if (input.ifMatch !== undefined) {
        const currentEtag = computeEtag(toSessionResource(context, session.value));
        const matches = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
        if (!matches.isOk) return matches;
      }
      const revoked = await updateSession(transaction, { sessionId: id, changes: { revokedAt: new Date() } });
      if (!revoked.isOk) return revoked;
      await forgetKnownBrowser(transaction, { sessionId: id });
      await emitEvent(transaction, {
        type: eventTypeOf(realm.value, "session.revoked"),
        actor: { type: "user", id: subjectId },
        data: { sessionId: id, reason: "signed_out" },
      });
      return ok(undefined);
    },
  });
  return ended.isOk ? realm : ended;
}

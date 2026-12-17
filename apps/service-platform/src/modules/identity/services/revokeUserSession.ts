import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { RevokedSession } from "../interfaces/RevokedSession.ts";
import type { Session } from "../interfaces/Session.ts";
import type { UserSessionInput } from "../interfaces/UserSessionInput.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { findSession } from "../repositories/findSession.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import type { IfMatchCondition } from "../../../shared/interfaces/IfMatchCondition.ts";
import { toUserSessionResource } from "../mappers/toUserSessionResource.ts";
/**
 * Revokes one session of a user at once and emits `platform.session.revoked`.
 * Needs `user#manage_credentials` (`403`). A session of someone else, or one
 * that already ended, is `404`. Revoking the caller's own session signs it
 * out (`reason` `signed_out`). `If-Match` is not required; when sent, a
 * mismatch is `412` (policy 08 § 8.10 (4)).
 */
export async function revokeUserSession(
  context: RequestContext,
  input: UserSessionInput & IfMatchCondition,
): Promise<RevokedSession> {
  const realm = userRealmOf(context);
  await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  const current = sessionIdOf(context) === input.sessionId;
  await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const session = await findSession(transaction, { sessionId: input.sessionId });
      if (session === undefined || !isOpenSessionOf(session, input.userId))
        throw notFoundError("The session");
      if (input.ifMatch !== undefined) {
        assertIfMatch({
          ifMatch: input.ifMatch,
          currentEtag: computeEtag(toUserSessionResource(context, session)),
        });
      }
      await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: new Date() } });
      await emitEvent(transaction, {
        type: "platform.session.revoked",
        actor: principalActorOf(context),
        data: { sessionId: session.id, reason: current ? "signed_out" : "revoked" },
      });
    },
  });
  return { current, realm };
}

/** Whether a session belongs to the user and has not ended. */
function isOpenSessionOf(session: Session, userId: string): boolean {
  return session.subjectId === userId && session.revokedAt === null && session.expiresAt > new Date();
}

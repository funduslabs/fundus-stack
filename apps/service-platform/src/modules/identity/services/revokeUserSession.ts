import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { RevokedSession } from "../interfaces/RevokedSession.ts";
import type { Session } from "../interfaces/Session.ts";
import type { UserSessionInput } from "../interfaces/UserSessionInput.ts";
import { findSession } from "../repositories/findSession.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { sessionIdOf } from "./sessionIdOf.ts";

/**
 * Revokes one session of a user at once and emits `platform.session.revoked`. A
 * session of someone else, or one that already ended, is `404`, and so is
 * a user without `user#manage_credentials`. Revoking the caller's own
 * session signs it out (`reason` `signed_out`).
 */
export async function revokeUserSession(
  context: RequestContext,
  input: UserSessionInput,
): Promise<RevokedSession> {
  const realm = userRealmOf(context);
  const permitted = await hasResourcePermission(context, {
    resource: { type: "user", id: input.userId },
    permission: "manage_credentials",
  });
  if (!permitted) throw notFoundError("The session");
  const current = sessionIdOf(context) === input.sessionId;
  await withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const session = await findSession(transaction, { sessionId: input.sessionId });
      if (session === undefined || !isOpenSessionOf(session, input.userId))
        throw notFoundError("The session");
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

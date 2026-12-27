import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIfMatchCondition } from "../../../interfaces/IIfMatchCondition.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { partitionOf } from "../../../services/partitionOf.ts";
import type { IRevokedSession } from "../interfaces/IRevokedSession.ts";
import type { ISession } from "../interfaces/ISession.ts";
import type { IReadUserSessionArgs } from "../interfaces/IReadUserSessionArgs.ts";
import { readPermittedUser } from "../../../services/readPermittedUser.ts";
import { findSession } from "../repositories/findSession.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { userRealmOf } from "./userRealmOf.ts";
import { sessionIdOf } from "./sessionIdOf.ts";
import { toUserSessionResource } from "./toUserSessionResource.ts";

/**
 * Revokes one session of a user at once and emits `platform.session.revoked`.
 * Needs `user#manage_credentials` (`403`). A session of someone else, or one
 * that already ended, is `404`. Revoking the caller's own session signs it
 * out (`reason` `signed_out`). `If-Match` is not required; when sent, a
 * mismatch is `412` (policy 08 § 8.10 (4)).
 *
 * @param context - The context of the request.
 * @param input - The user, the session and `If-Match`.
 * @returns Whether it was the caller's session, or why it was not revoked.
 */
export async function deleteUserSession(
  context: IRequestContext,
  input: IReadUserSessionArgs & IIfMatchCondition,
): Promise<IResult<IRevokedSession, IRequestError>> {
  const realm = userRealmOf(context);
  if (!realm.isOk) return realm;
  const user = await readPermittedUser(context, { userId: input.userId, permission: "manage_credentials" });
  if (!user.isOk) return user;
  const isCurrent = sessionIdOf(context) === input.sessionId;
  const revoked = await runTenantTransaction(context, {
    tenantId: partitionOf(realm.value),
    work: async (transaction) => {
      const session = await findSession(transaction, { sessionId: input.sessionId });
      if (session === undefined || !isOpenSessionOf(session, input.userId))
        return err(notFoundError("The session"));
      const currentEtag = computeEtag(toUserSessionResource(context, session));
      const ifMatch =
        input.ifMatch === undefined ? undefined : checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (ifMatch?.isOk === false) return ifMatch;
      const updated = await updateSession(transaction, {
        sessionId: session.id,
        changes: { revokedAt: new Date() },
      });
      if (!updated.isOk) return updated;
      await emitEvent(transaction, {
        type: "platform.session.revoked",
        actor: principalActorOf(context),
        data: { sessionId: session.id, reason: isCurrent ? "signed_out" : "revoked" },
      });
      return ok(undefined);
    },
  });
  if (!revoked.isOk) return revoked;
  return ok({ isCurrent, realm: realm.value });
}

/** Whether a session belongs to the user and has not ended. */
function isOpenSessionOf(session: ISession, userId: string): boolean {
  return session.subjectId === userId && session.revokedAt === null && session.expiresAt > new Date();
}

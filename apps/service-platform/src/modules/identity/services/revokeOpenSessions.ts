import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import type { RevokeSessionsInput } from "../interfaces/RevokeSessionsInput.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Revokes every session of a user that has not ended yet, except the one
 * to keep, and emits one `session.revoked` per session.
 */
export async function revokeOpenSessions(context: RequestContext, input: RevokeSessionsInput): Promise<void> {
  const now = new Date();
  const sessions = await lockOpenSessionsOfSubject(input.transaction, {
    subjectId: input.userId,
    createdUntil: now,
  });
  const revocable = sessions.filter(
    (session) => session.expiresAt > now && session.id !== input.keepSessionId,
  );
  for (const session of revocable) {
    await updateSession(input.transaction, { sessionId: session.id, changes: { revokedAt: now } });
    await emitEvent(input.transaction, {
      type: "session.revoked",
      actor: principalActorOf(context),
      data: { sessionId: session.id, reason: input.reason },
    });
  }
}

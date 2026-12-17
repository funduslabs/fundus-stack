import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { RevokeSessionsInput } from "../interfaces/RevokeSessionsInput.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Revokes every session of a user that has not ended yet, except the one
 * to keep, and emits one `platform.session.revoked` per session.
 */
export async function revokeOpenSessions(
  _context: ApplicationContext,
  input: RevokeSessionsInput,
): Promise<void> {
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
      type: "platform.session.revoked",
      actor: input.actor,
      data: { sessionId: session.id, reason: input.reason },
    });
  }
}

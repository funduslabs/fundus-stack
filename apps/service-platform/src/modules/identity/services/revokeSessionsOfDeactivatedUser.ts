import { withTenantTransaction } from "../../../shared/database/index.ts";
import { emitEvent, type EventConsumer } from "../../../shared/outbox/index.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Outbox consumer of `user.deactivated`: revokes every session the user
 * had when it was deactivated and emits `session.revoked` (reason
 * `user_deactivated`) for each. Sessions of a later reactivation stay.
 * Authentication refuses a deactivated user already, so this only makes
 * the end of the sessions permanent and visible.
 */
export const revokeSessionsOfDeactivatedUser: EventConsumer = async (context, event) => {
  if (event.type !== "user.deactivated") return;
  const { userId } = event.data as { readonly userId?: unknown };
  if (typeof userId !== "string") return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const sessions = await lockOpenSessionsOfSubject(transaction, {
        subjectId: userId,
        createdUntil: new Date(event.occurredAt),
      });
      for (const session of sessions) {
        await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: new Date() } });
        await emitEvent(transaction, {
          type: "session.revoked",
          actor: event.actor,
          data: { sessionId: session.id, reason: "user_deactivated" },
        });
      }
    },
  });
};

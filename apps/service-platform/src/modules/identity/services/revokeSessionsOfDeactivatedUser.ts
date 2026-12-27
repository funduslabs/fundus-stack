import { ok } from "@fundusstack/platform-sdk/core";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { lockOpenSessionsOfSubject } from "../repositories/lockOpenSessionsOfSubject.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/** The events that end a user's sessions, and the `reason` of their `platform.session.revoked`. */
const REASONS: Readonly<Record<string, string>> = {
  "platform.user.deactivated": "user_deactivated",
  "platform.user.deleted": "user_deleted",
} as const;

/**
 * Outbox consumer of `platform.user.deactivated` and `platform.user.deleted`: revokes every
 * session the user had at that moment and emits `platform.session.revoked` (reason
 * `user_deactivated` or `user_deleted`) for each. Sessions of a later reactivation stay.
 * Authentication refuses a deactivated user already, so this only makes
 * the end of the sessions permanent and visible.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored, or the error of revoking a session.
 */
export const revokeSessionsOfDeactivatedUser: IEventConsumer = async (context, event) => {
  const reason = REASONS[event.type];
  if (reason === undefined) return ok(undefined);
  const userId = eventDataStringOf(event, "userId");
  if (userId === undefined) return ok(undefined);
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const sessions = await lockOpenSessionsOfSubject(transaction, {
        subjectId: userId,
        createdUntil: eventCutoffOf(event),
      });
      for (const session of sessions) {
        const revoked = await updateSession(transaction, {
          sessionId: session.id,
          changes: { revokedAt: new Date() },
        });
        if (!revoked.isOk) return revoked;
        await emitEvent(transaction, {
          type: "platform.session.revoked",
          actor: event.actor,
          data: { sessionId: session.id, reason },
        });
      }
      return ok(undefined);
    },
  });
};

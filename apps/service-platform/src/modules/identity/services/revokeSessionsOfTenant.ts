import { ok } from "@fundusstack/platform-sdk/core";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../services/isTenantAddressChangedEvent.ts";
import { isTenantSuspendedEvent } from "../../../services/isTenantSuspendedEvent.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { lockOpenSessionsOfTenant } from "../repositories/lockOpenSessionsOfTenant.ts";
import { updateSession } from "../repositories/updateSession.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";

/**
 * Outbox consumer of the suspension of a tenant and of a new address of it:
 * revokes every session the tenant had at that moment and emits
 * `platform.session.revoked` (reason `tenant_suspended` or
 * `tenant_address_changed`) for each, so nobody comes back to an old session
 * after the tenant is reactivated or reached at its new address. Sessions of
 * a later sign-in stay. The old origin is closed already; this makes the end
 * permanent and visible.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored, or the error of revoking a session.
 */
export const revokeSessionsOfTenant: IEventConsumer = async (context, event) => {
  const isSuspended = isTenantSuspendedEvent(event);
  if (!isSuspended && !isTenantAddressChangedEvent(event)) return ok(undefined);
  const reason = isSuspended ? "tenant_suspended" : "tenant_address_changed";
  return runTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const sessions = await lockOpenSessionsOfTenant(transaction, {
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

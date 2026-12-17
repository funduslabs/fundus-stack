import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../shared/isTenantAddressChangedEvent.ts";
import { isTenantSuspendedEvent } from "../../../shared/isTenantSuspendedEvent.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { lockOpenSessionsOfTenant } from "../repositories/lockOpenSessionsOfTenant.ts";
import { updateSession } from "../repositories/updateSession.ts";

/**
 * Outbox consumer of the suspension of a tenant and of a new address of it:
 * revokes every session the tenant had at that moment and emits
 * `platform.session.revoked` (reason `tenant_suspended` or
 * `tenant_address_changed`) for each, so nobody comes back to an old session
 * after the tenant is reactivated or reached at its new address. Sessions of
 * a later sign-in stay. The old origin is closed already; this makes the end
 * permanent and visible.
 */
export const revokeSessionsOfTenant: EventConsumer = async (context, event) => {
  const suspended = isTenantSuspendedEvent(event);
  if (!suspended && !isTenantAddressChangedEvent(event)) return;
  const reason = suspended ? "tenant_suspended" : "tenant_address_changed";
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const sessions = await lockOpenSessionsOfTenant(transaction, {
        createdUntil: new Date(event.occurredAt),
      });
      for (const session of sessions) {
        await updateSession(transaction, { sessionId: session.id, changes: { revokedAt: new Date() } });
        await emitEvent(transaction, {
          type: "platform.session.revoked",
          actor: event.actor,
          data: { sessionId: session.id, reason },
        });
      }
    },
  });
};

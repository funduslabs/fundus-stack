import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { isTenantSuspendedEvent } from "../../../shared/isTenantSuspendedEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { endAuthorizations } from "./endAuthorizations.ts";

/**
 * Outbox consumer of the suspension of a tenant: deletes every consent of
 * the tenant and revokes its OAuth grants and their tokens, with
 * `platform.authorized_application.revoked` per user and application. After
 * the reactivation the users consent again.
 */
export const endAuthorizationsOfSuspendedTenant: EventConsumer = async (context, event) => {
  if (!isTenantSuspendedEvent(event)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => endAuthorizations({ transaction, reason: "tenant_suspended", actor: event.actor }),
  });
};

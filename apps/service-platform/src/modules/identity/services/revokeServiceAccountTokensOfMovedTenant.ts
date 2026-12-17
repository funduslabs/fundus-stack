import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../shared/isTenantAddressChangedEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { revokeServiceAccountTokensOfTenant } from "../repositories/revokeServiceAccountTokensOfTenant.ts";

/**
 * Outbox consumer of a new address of a tenant: revokes the access tokens its
 * service accounts got under the old issuer. Their credentials stay, so they
 * get new tokens at the new address.
 */
export const revokeServiceAccountTokensOfMovedTenant: EventConsumer = async (context, event) => {
  if (!isTenantAddressChangedEvent(event)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) =>
      revokeServiceAccountTokensOfTenant(transaction, { createdUntil: new Date(event.occurredAt) }),
  });
};

import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../shared/isTenantAddressChangedEvent.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { revokeGrantsCreatedUntil } from "../repositories/revokeGrantsCreatedUntil.ts";
import { revokeTokensOfGrants } from "../repositories/revokeTokensOfGrants.ts";

/**
 * Outbox consumer of a new address of a tenant: revokes its OAuth grants and
 * their tokens, which name the old issuer. The consents stay, so an
 * application is authorised again by signing in, without the consent screen.
 */
export const revokeGrantsOfMovedTenant: EventConsumer = async (context, event) => {
  if (!isTenantAddressChangedEvent(event)) return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const grantIds = await revokeGrantsCreatedUntil(transaction, {
        createdUntil: new Date(event.occurredAt),
        reason: "tenant_address_changed",
      });
      await revokeTokensOfGrants(transaction, { grantIds, at: new Date() });
    },
  });
};

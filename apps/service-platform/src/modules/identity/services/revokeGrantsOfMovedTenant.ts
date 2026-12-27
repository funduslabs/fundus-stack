import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../services/isTenantAddressChangedEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { revokeGrantsCreatedUntil } from "../repositories/revokeGrantsCreatedUntil.ts";
import { revokeTokensOfGrants } from "../repositories/revokeTokensOfGrants.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";

/**
 * Outbox consumer of a new address of a tenant: revokes its OAuth grants and
 * their tokens, which name the old issuer. The consents stay, so an
 * application is authorised again by signing in, without the consent screen.
 *
 * @param context - The work context the tenant transaction is opened with.
 * @param event - The outbox event; other types are ignored.
 * @returns `ok` once the event is handled or ignored.
 */
export const revokeGrantsOfMovedTenant: IEventConsumer = async (context, event) => {
  if (!isTenantAddressChangedEvent(event)) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: async (transaction) => {
      const grantIds = await revokeGrantsCreatedUntil(transaction, {
        createdUntil: eventCutoffOf(event),
        reason: "tenant_address_changed",
      });
      await revokeTokensOfGrants(transaction, { grantIds, at: new Date() });
    },
  });
  return ok(undefined);
};

import { ok } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { isTenantAddressChangedEvent } from "../../../services/isTenantAddressChangedEvent.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { revokeServiceAccountTokensOfTenant } from "../repositories/revokeServiceAccountTokensOfTenant.ts";
import { eventCutoffOf } from "../../../repositories/eventCutoffOf.ts";

/**
 * Outbox consumer of a new address of a tenant: revokes the access tokens its
 * service accounts got under the old issuer. Their credentials stay, so they
 * get new tokens at the new address.
 */
export const revokeServiceAccountTokensOfMovedTenant: IEventConsumer = async (context, event) => {
  if (!isTenantAddressChangedEvent(event)) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) =>
      revokeServiceAccountTokensOfTenant(transaction, { createdUntil: eventCutoffOf(event) }),
  });
  return ok(undefined);
};

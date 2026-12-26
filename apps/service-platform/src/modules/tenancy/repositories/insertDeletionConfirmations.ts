import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * Records that the final deletion of the transaction's tenant waits for these
 * services; a service recorded already stays as it is.
 *
 * @param transaction - The transaction of the tenant being deleted.
 * @param services - The slugs of the services that must confirm; none is a no-op.
 */
export async function insertDeletionConfirmations(
  transaction: ITenantTransaction,
  services: readonly string[],
): Promise<void> {
  if (services.length === 0) return;
  await transaction.database
    .insert(tenancyDeletionConfirmation)
    .values(services.map((service) => ({ tenantId: transaction.tenantId, id: createUuidV7(), service })))
    .onConflictDoNothing();
}

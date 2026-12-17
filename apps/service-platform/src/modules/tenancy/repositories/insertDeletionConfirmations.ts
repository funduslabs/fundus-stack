import { createUuidV7 } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * Records that the final deletion of the transaction's tenant waits for these
 * services; a service recorded already stays as it is.
 */
export async function insertDeletionConfirmations(
  transaction: TenantTransaction,
  services: readonly string[],
): Promise<void> {
  if (services.length === 0) return;
  await transaction.database
    .insert(tenancyDeletionConfirmation)
    .values(services.map((service) => ({ tenantId: transaction.tenantId, id: createUuidV7(), service })))
    .onConflictDoNothing();
}

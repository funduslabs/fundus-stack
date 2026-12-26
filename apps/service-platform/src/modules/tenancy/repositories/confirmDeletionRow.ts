import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { isNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeletionConfirmation } from "../interfaces/IDeletionConfirmation.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * Records that a service confirmed the deletion of the transaction's tenant.
 * Returns the row when this call recorded it, `undefined` when the service had
 * confirmed before.
 *
 * @param transaction - The transaction of the tenant being deleted.
 * @param service - The slug of the service that deleted its data of the tenant.
 * @returns The new confirmation, or `undefined` for a repeated one.
 */
export async function confirmDeletionRow(
  transaction: ITenantTransaction,
  service: string,
): Promise<IDeletionConfirmation | undefined> {
  const confirmedAt = new Date();
  const [row] = await transaction.database
    .insert(tenancyDeletionConfirmation)
    .values({ tenantId: transaction.tenantId, id: createUuidV7(), service, confirmedAt })
    .onConflictDoUpdate({
      target: [tenancyDeletionConfirmation.tenantId, tenancyDeletionConfirmation.service],
      set: { confirmedAt },
      setWhere: isNull(tenancyDeletionConfirmation.confirmedAt),
    })
    .returning({
      id: tenancyDeletionConfirmation.id,
      service: tenancyDeletionConfirmation.service,
      confirmedAt: tenancyDeletionConfirmation.confirmedAt,
    });
  return row;
}

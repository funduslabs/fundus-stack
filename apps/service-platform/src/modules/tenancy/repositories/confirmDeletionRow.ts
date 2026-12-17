import { createUuidV7 } from "@fundusstack/core";
import { isNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeletionConfirmation } from "../interfaces/DeletionConfirmation.ts";
import { tenancyDeletionConfirmation } from "../tables/tenancyDeletionConfirmation.ts";

/**
 * Records that a service confirmed the deletion of the transaction's tenant.
 * Returns the row when this call recorded it, `undefined` when the service had
 * confirmed before.
 */
export async function confirmDeletionRow(
  transaction: TenantTransaction,
  service: string,
): Promise<DeletionConfirmation | undefined> {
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

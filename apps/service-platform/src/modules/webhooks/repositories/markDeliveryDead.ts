import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeadDeliveryInput } from "../interfaces/DeadDeliveryInput.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Ends a delivery without an attempt (`dead`), e.g. because its
 * subscription is disabled, and releases the worker's claim.
 */
export async function markDeliveryDead(
  transaction: TenantTransaction,
  input: DeadDeliveryInput,
): Promise<void> {
  await transaction.database
    .update(webhooksDelivery)
    .set({ status: "dead", lastError: input.error, nextAttemptAt: null, lockedUntil: null })
    .where(
      and(eq(webhooksDelivery.tenantId, transaction.tenantId), eq(webhooksDelivery.id, input.deliveryId)),
    );
}

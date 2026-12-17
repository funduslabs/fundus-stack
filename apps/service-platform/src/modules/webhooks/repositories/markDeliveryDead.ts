import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeadDeliveryInput } from "../interfaces/DeadDeliveryInput.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Ends a delivery without an attempt (`dead`), e.g. because its
 * subscription is disabled or its internal subscriber is no longer
 * configured, and releases the worker's claim. Nothing changes when another
 * claim holds the delivery by now.
 */
export async function markDeliveryDead(
  transaction: TenantTransaction,
  input: DeadDeliveryInput,
): Promise<void> {
  await transaction.database
    .update(webhooksDelivery)
    .set({ status: "dead", lastError: input.error, nextAttemptAt: null, lockedUntil: null, claimToken: null })
    .where(
      and(
        eq(webhooksDelivery.tenantId, transaction.tenantId),
        eq(webhooksDelivery.id, input.deliveryId),
        eq(webhooksDelivery.claimToken, input.claimToken),
      ),
    );
}

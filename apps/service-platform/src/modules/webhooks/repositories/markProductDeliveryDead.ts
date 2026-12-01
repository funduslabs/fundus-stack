import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeadDeliveryInput } from "../interfaces/DeadDeliveryInput.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Ends a delivery to a product without an attempt (`dead`), e.g. because
 * its subscriber is no longer configured, and releases the worker's claim.
 */
export async function markProductDeliveryDead(
  transaction: TenantTransaction,
  input: DeadDeliveryInput,
): Promise<void> {
  await transaction.database
    .update(webhooksProductDelivery)
    .set({ status: "dead", lastError: input.error, nextAttemptAt: null, lockedUntil: null })
    .where(
      and(
        eq(webhooksProductDelivery.tenantId, transaction.tenantId),
        eq(webhooksProductDelivery.id, input.deliveryId),
      ),
    );
}

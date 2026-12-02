import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeadProductDeliveryInput } from "../interfaces/DeadProductDeliveryInput.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Ends a delivery to a product without an attempt (`dead`), e.g. because
 * its subscriber is no longer configured, and releases the worker's claim.
 * Nothing changes when another claim holds the delivery by now.
 */
export async function markProductDeliveryDead(
  transaction: TenantTransaction,
  input: DeadProductDeliveryInput,
): Promise<void> {
  await transaction.database
    .update(webhooksProductDelivery)
    .set({ status: "dead", lastError: input.error, nextAttemptAt: null, lockedUntil: null, claimToken: null })
    .where(
      and(
        eq(webhooksProductDelivery.tenantId, transaction.tenantId),
        eq(webhooksProductDelivery.id, input.deliveryId),
        eq(webhooksProductDelivery.claimToken, input.claimToken),
      ),
    );
}

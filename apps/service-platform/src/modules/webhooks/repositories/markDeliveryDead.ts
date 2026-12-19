import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IMarkDeliveryDeadArgs } from "../interfaces/IMarkDeliveryDeadArgs.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Ends a delivery without an attempt (`dead`), e.g. because its
 * subscription is disabled or its internal subscriber is no longer
 * configured, and releases the worker's claim. Nothing changes when another
 * claim holds the delivery by now.
 *
 * @param transaction - The transaction of the delivery's tenant.
 * @param input - The delivery, the token of the worker's claim and why no attempt is made.
 */
export async function markDeliveryDead(
  transaction: ITenantTransaction,
  input: IMarkDeliveryDeadArgs,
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

import { and, eq, gt } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Sets the failed attempts in a row of a subscription back to zero after
 * a successful attempt (no write when it is zero already).
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription whose attempt succeeded.
 */
export async function resetSubscriptionFailures(
  transaction: ITenantTransaction,
  input: ISubscriptionId,
): Promise<void> {
  await transaction.database
    .update(webhooksSubscription)
    .set({ consecutiveFailures: 0 })
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
        gt(webhooksSubscription.consecutiveFailures, 0),
      ),
    );
}

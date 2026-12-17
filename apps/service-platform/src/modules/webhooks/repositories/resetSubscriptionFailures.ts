import { and, eq, gt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Sets the failed attempts in a row of a subscription back to zero after
 * a successful attempt (no write when it is zero already).
 */
export async function resetSubscriptionFailures(
  transaction: TenantTransaction,
  input: SubscriptionIdInput,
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

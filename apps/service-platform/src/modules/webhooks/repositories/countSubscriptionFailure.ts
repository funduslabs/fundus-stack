import { and, eq, sql } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Counts one more failed attempt in a row for a subscription and returns
 * the new count. `updated_at` stays: the count is no visible attribute.
 */
export async function countSubscriptionFailure(
  transaction: TenantTransaction,
  input: SubscriptionIdInput,
): Promise<number> {
  const [row] = await transaction.database
    .update(webhooksSubscription)
    .set({ consecutiveFailures: sql`${webhooksSubscription.consecutiveFailures} + 1` })
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    )
    .returning({ consecutiveFailures: webhooksSubscription.consecutiveFailures });
  return row?.consecutiveFailures ?? 0;
}

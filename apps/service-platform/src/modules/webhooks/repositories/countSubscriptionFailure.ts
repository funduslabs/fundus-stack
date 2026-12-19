import { and, eq, sql } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Counts one more failed attempt in a row for a subscription and returns
 * the new count. `updated_at` stays: the count is no visible attribute.
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription whose attempt failed.
 * @returns The failed attempts in a row, this one included.
 */
export async function countSubscriptionFailure(
  transaction: ITenantTransaction,
  input: ISubscriptionId,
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

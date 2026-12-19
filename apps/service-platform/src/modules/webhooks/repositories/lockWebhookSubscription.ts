import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds a webhook subscription of the transaction's tenant and locks it
 * until the transaction ends, so a change compares and writes the same
 * version and concurrent attempts count failures one after another.
 *
 * @param transaction - The transaction of the subscription's tenant, which holds the lock.
 * @param input - The subscription to lock.
 * @returns The subscription, or `undefined` when the tenant has none with that id.
 */
export async function lockWebhookSubscription(
  transaction: ITenantTransaction,
  input: ISubscriptionId,
): Promise<IWebhookSubscription | undefined> {
  const [subscription] = await transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    )
    .limit(1)
    .for("update");
  return subscription;
}

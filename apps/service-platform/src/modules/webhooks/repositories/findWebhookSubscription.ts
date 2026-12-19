import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds a webhook subscription of the transaction's tenant.
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription to find.
 * @returns The subscription, or `undefined` when the tenant has none with that id.
 */
export async function findWebhookSubscription(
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
    .limit(1);
  return subscription;
}

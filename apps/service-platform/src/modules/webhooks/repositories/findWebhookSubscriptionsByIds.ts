import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFindWebhookSubscriptionsByIdsArgs } from "../interfaces/IFindWebhookSubscriptionsByIdsArgs.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds the subscriptions of the transaction's tenant with these ids.
 */
export async function findWebhookSubscriptionsByIds(
  transaction: ITenantTransaction,
  input: IFindWebhookSubscriptionsByIdsArgs,
): Promise<IWebhookSubscription[]> {
  if (input.subscriptionIds.length === 0) return [];
  return transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        inArray(webhooksSubscription.id, [...input.subscriptionIds]),
      ),
    );
}

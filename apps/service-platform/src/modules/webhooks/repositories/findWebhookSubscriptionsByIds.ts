import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdsInput } from "../interfaces/SubscriptionIdsInput.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds the subscriptions of the transaction's tenant with these ids.
 */
export async function findWebhookSubscriptionsByIds(
  transaction: TenantTransaction,
  input: SubscriptionIdsInput,
): Promise<WebhookSubscription[]> {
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

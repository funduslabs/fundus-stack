import { and, eq, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionListQuery } from "../interfaces/SubscriptionListQuery.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";
import { sortConditionsOf } from "./sortConditionsOf.ts";
import { subscriptionSortColumns } from "./subscriptionSortColumns.ts";

/**
 * Reads the subscriptions of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listWebhookSubscriptionRows(
  transaction: TenantTransaction,
  input: SubscriptionListQuery,
): Promise<WebhookSubscription[]> {
  const { after, orderBy } = sortConditionsOf(input, subscriptionSortColumns);
  return transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(webhooksSubscription.status, input.statuses as ("active" | "disabled")[])
          : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

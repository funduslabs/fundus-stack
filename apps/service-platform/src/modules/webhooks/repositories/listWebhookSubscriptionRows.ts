import { and, eq, inArray } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionListQuery } from "../interfaces/ISubscriptionListQuery.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import { subscriptionSortColumns } from "./subscriptionSortColumns.ts";
import { isSubscriptionStatus } from "./isSubscriptionStatus.ts";

/**
 * Reads the subscriptions of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the subscriptions' tenant.
 * @param input - The filters, sort order, cursor and page size.
 * @returns The rows of the page, in the sort order.
 */
export async function listWebhookSubscriptionRows(
  transaction: ITenantTransaction,
  input: ISubscriptionListQuery,
): Promise<IWebhookSubscription[]> {
  const { after, orderBy } = sortConditionsOf(input, subscriptionSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        input.statuses.length > 0
          ? inArray(webhooksSubscription.status, input.statuses.filter(isSubscriptionStatus))
          : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

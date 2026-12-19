import { and, eq, gt, inArray, isNotNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeliveryListQuery } from "../interfaces/IDeliveryListQuery.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";
import { deliverySortColumns } from "./deliverySortColumns.ts";
import { isDeliveryStatus } from "./isDeliveryStatus.ts";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";

/**
 * Reads the kept deliveries to subscriptions of the transaction's tenant (not those to
 * internal subscribers, which tenants never see) that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction of the deliveries' tenant.
 * @param input - The filters, sort order, cursor and page size.
 * @returns The rows of the page, in the sort order.
 */
export async function listWebhookDeliveryRows(
  transaction: ITenantTransaction,
  input: IDeliveryListQuery,
): Promise<IWebhookDelivery[]> {
  const { after, orderBy } = sortConditionsOf(input, deliverySortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(webhooksDelivery)
    .where(
      and(
        eq(webhooksDelivery.tenantId, transaction.tenantId),
        gt(webhooksDelivery.createdAt, input.createdAfter),
        isNotNull(webhooksDelivery.subscriptionId),
        input.subscriptionIds.length > 0
          ? inArray(webhooksDelivery.subscriptionId, [...input.subscriptionIds])
          : undefined,
        input.statuses.length > 0
          ? inArray(webhooksDelivery.status, input.statuses.filter(isDeliveryStatus))
          : undefined,
        input.eventTypes.length > 0 ? inArray(webhooksDelivery.eventType, [...input.eventTypes]) : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

import { and, eq, gt, inArray } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { DeliveryListQuery } from "../interfaces/DeliveryListQuery.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";
import { deliverySortColumns } from "./deliverySortColumns.ts";
import { sortConditionsOf } from "./sortConditionsOf.ts";

/**
 * Reads the kept deliveries of the transaction's tenant that match the
 * filters, in the sort order, starting after the cursor (keyset pagination).
 */
export async function listWebhookDeliveryRows(
  transaction: TenantTransaction,
  input: DeliveryListQuery,
): Promise<WebhookDelivery[]> {
  const { after, orderBy } = sortConditionsOf(input, deliverySortColumns);
  return transaction.database
    .select()
    .from(webhooksDelivery)
    .where(
      and(
        eq(webhooksDelivery.tenantId, transaction.tenantId),
        gt(webhooksDelivery.createdAt, input.createdAfter),
        input.subscriptionIds.length > 0
          ? inArray(webhooksDelivery.subscriptionId, [...input.subscriptionIds])
          : undefined,
        input.statuses.length > 0
          ? inArray(webhooksDelivery.status, input.statuses as WebhookDelivery["status"][])
          : undefined,
        input.eventTypes.length > 0 ? inArray(webhooksDelivery.eventType, [...input.eventTypes]) : undefined,
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}

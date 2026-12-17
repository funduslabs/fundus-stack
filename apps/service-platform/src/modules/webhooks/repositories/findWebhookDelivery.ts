import { and, eq, gt, isNotNull } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeliveryLookup } from "../interfaces/DeliveryLookup.ts";
import type { WebhookDelivery } from "../interfaces/WebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Finds a delivery to a subscription of the transaction's tenant that is still kept.
 */
export async function findWebhookDelivery(
  transaction: TenantTransaction,
  input: DeliveryLookup,
): Promise<WebhookDelivery | undefined> {
  const [delivery] = await transaction.database
    .select()
    .from(webhooksDelivery)
    .where(
      and(
        eq(webhooksDelivery.tenantId, transaction.tenantId),
        eq(webhooksDelivery.id, input.deliveryId),
        gt(webhooksDelivery.createdAt, input.createdAfter),
        isNotNull(webhooksDelivery.subscriptionId),
      ),
    )
    .limit(1);
  return delivery;
}

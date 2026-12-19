import { and, eq, gt, isNotNull } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeliveryLookup } from "../interfaces/IDeliveryLookup.ts";
import type { IWebhookDelivery } from "../interfaces/IWebhookDelivery.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Finds a delivery to a subscription of the transaction's tenant that is still kept.
 */
export async function findWebhookDelivery(
  transaction: ITenantTransaction,
  input: IDeliveryLookup,
): Promise<IWebhookDelivery | undefined> {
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

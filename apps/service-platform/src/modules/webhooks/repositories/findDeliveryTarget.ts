import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { DeliveryIdInput } from "../interfaces/DeliveryIdInput.ts";
import type { DeliveryTarget } from "../interfaces/DeliveryTarget.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds a delivery of the transaction's tenant with its subscription, which
 * a delivery to an internal subscriber does not have.
 */
export async function findDeliveryTarget(
  transaction: TenantTransaction,
  input: DeliveryIdInput,
): Promise<DeliveryTarget | undefined> {
  const [row] = await transaction.database
    .select({ delivery: webhooksDelivery, subscription: webhooksSubscription })
    .from(webhooksDelivery)
    .leftJoin(
      webhooksSubscription,
      and(
        eq(webhooksSubscription.tenantId, webhooksDelivery.tenantId),
        eq(webhooksSubscription.id, webhooksDelivery.subscriptionId),
      ),
    )
    .where(
      and(eq(webhooksDelivery.tenantId, transaction.tenantId), eq(webhooksDelivery.id, input.deliveryId)),
    )
    .limit(1);
  return row === undefined
    ? undefined
    : { delivery: row.delivery, subscription: row.subscription ?? undefined };
}

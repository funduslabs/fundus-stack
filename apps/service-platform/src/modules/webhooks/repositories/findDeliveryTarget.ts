import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IDeliveryId } from "../interfaces/IDeliveryId.ts";
import type { IDeliveryTarget } from "../interfaces/IDeliveryTarget.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Finds a delivery of the transaction's tenant with its subscription, which
 * a delivery to an internal subscriber does not have.
 *
 * @param transaction - The transaction of the delivery's tenant.
 * @param input - The delivery to find.
 * @returns The delivery and its subscription, or `undefined` when the delivery is gone.
 */
export async function findDeliveryTarget(
  transaction: ITenantTransaction,
  input: IDeliveryId,
): Promise<IDeliveryTarget | undefined> {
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

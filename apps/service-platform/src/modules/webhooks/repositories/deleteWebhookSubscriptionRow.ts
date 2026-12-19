import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ISubscriptionId } from "../interfaces/ISubscriptionId.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Deletes a subscription of the transaction's tenant; its deliveries go
 * with it (foreign key `on delete cascade`).
 *
 * @param transaction - The transaction of the subscription's tenant.
 * @param input - The subscription to delete.
 */
export async function deleteWebhookSubscriptionRow(
  transaction: ITenantTransaction,
  input: ISubscriptionId,
): Promise<void> {
  await transaction.database
    .delete(webhooksSubscription)
    .where(
      and(
        eq(webhooksSubscription.tenantId, transaction.tenantId),
        eq(webhooksSubscription.id, input.subscriptionId),
      ),
    );
}

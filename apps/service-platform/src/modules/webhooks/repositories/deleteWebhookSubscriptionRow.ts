import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { SubscriptionIdInput } from "../interfaces/SubscriptionIdInput.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * Deletes a subscription of the transaction's tenant; its deliveries go
 * with it (foreign key `on delete cascade`).
 */
export async function deleteWebhookSubscriptionRow(
  transaction: TenantTransaction,
  input: SubscriptionIdInput,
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

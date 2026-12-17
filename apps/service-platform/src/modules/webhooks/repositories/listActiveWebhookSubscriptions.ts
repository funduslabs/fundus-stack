import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { WebhookSubscription } from "../interfaces/WebhookSubscription.ts";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The active webhook subscriptions of the transaction's tenant.
 */
export async function listActiveWebhookSubscriptions(
  transaction: TenantTransaction,
): Promise<WebhookSubscription[]> {
  return transaction.database
    .select()
    .from(webhooksSubscription)
    .where(
      and(eq(webhooksSubscription.tenantId, transaction.tenantId), eq(webhooksSubscription.status, "active")),
    );
}
